package spike.otp;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.keycloak.util.JsonSerialization;

/**
 * Offline tool; Keycloak must be stopped, because its user cache would not see the change. Prints counts only.
 *   verify          every TOTP secret is an envelope that opens with the keyring (run before a start)
 *   migrate         encrypts plain secrets and re-encrypts envelopes of older keys with the primary key; one transaction, repeatable
 *   decrypt-export  realm export on stdin, the same export with opened secrets on stdout (only for a move to another product)
 */
public final class OtpSecretTool {
    private record Row(String id, OtpRecord record, String userId, String realmId) {}

    public static void main(String[] args) throws Exception {
        OtpKeyring keyring = OtpKeyring.load(System.getenv("OTP_KEYRING_FILE"));
        switch (args.length == 1 ? args[0] : "") {
            case "decrypt-export" -> decryptExport(keyring);
            case "verify", "migrate" -> database(keyring, args[0].equals("migrate"));
            default -> throw new IllegalArgumentException("usage: verify | migrate | decrypt-export");
        }
    }

    private static void database(OtpKeyring keyring, boolean write) throws SQLException {
        try (Connection db = DriverManager.getConnection(System.getenv("KC_DB_URL"), System.getenv("KC_DB_USERNAME"), System.getenv("KC_DB_PASSWORD")); Statement st = db.createStatement()) {
            db.setAutoCommit(false);
            if (write) {
                if (number(st, "select count(*) from pg_stat_activity where datname = current_database() and usename = current_user and pid <> pg_backend_pid()") > 0) throw new IllegalStateException("Keycloak is still connected to the database; stop it first");
                st.execute("lock table credential in share row exclusive mode"); // a Keycloak that starts meanwhile cannot add a record unseen
            }
            if (number(st, "select (select count(*) from fed_user_credential where type = 'otp') + (select count(*) from credential where type = 'otp' and credential_data::jsonb->>'subType' is distinct from 'totp')") > 0)
                throw new IllegalStateException("Unsupported OTP credentials (counter based, or of a user of an external storage); nothing was changed");
            List<Row> rows = new ArrayList<>();
            try (ResultSet r = st.executeQuery("select c.id, c.secret_data, c.credential_data, u.id, u.realm_id from credential c join user_entity u on u.id = c.user_id where c.type = 'otp' order by c.id")) {
                while (r.next()) rows.add(new Row(r.getString(1), new OtpRecord(r.getString(2), r.getString(3)), r.getString(4), r.getString(5)));
            }
            int plain = 0, older = 0, unreadable = 0;
            try (PreparedStatement up = db.prepareStatement("update credential set secret_data = ?, credential_data = ? where id = ? and secret_data = ?")) {
                for (Row row : rows) {
                    OtpRecord opened = row.record();
                    try {
                        if (opened.isSealed()) {
                            opened = opened.open(keyring, row.realmId(), row.userId());
                            if (row.record().isPrimary(keyring)) continue;
                            older++;
                        } else plain++;
                    } catch (IllegalStateException e) {
                        unreadable++;
                        continue;
                    }
                    if (!write) continue;
                    OtpRecord sealed = opened.seal(keyring, row.realmId(), row.userId());
                    if (!sealed.open(keyring, row.realmId(), row.userId()).sameAs(opened)) throw new IllegalStateException("Read-back check failed; nothing was changed");
                    up.setString(1, sealed.secretData());
                    up.setString(2, sealed.credentialData());
                    up.setString(3, row.id());
                    up.setString(4, row.record().secretData());
                    if (up.executeUpdate() != 1) throw new IllegalStateException("A credential changed meanwhile; nothing was changed");
                }
            }
            System.out.printf("total=%d plain=%d older-key=%d unreadable=%d%n", rows.size(), plain, older, unreadable);
            if (unreadable > 0) throw new IllegalStateException("Unreadable secrets; nothing was changed");
            db.commit();
            if (!write && plain > 0) throw new IllegalStateException("Plain secrets remain: run migrate");
        }
    }

    private static long number(Statement st, String sql) throws SQLException {
        try (ResultSet r = st.executeQuery(sql)) {
            r.next();
            return r.getLong(1);
        }
    }

    @SuppressWarnings("unchecked")
    private static void decryptExport(OtpKeyring keyring) throws IOException {
        Map<String, Object> realm;
        try {
            realm = JsonSerialization.readValue(System.in, Map.class);
        } catch (IOException e) { // the message of the parser may quote the export
            throw new IllegalStateException("The export is not valid JSON");
        }
        for (Map<String, Object> user : (List<Map<String, Object>>) realm.getOrDefault("users", List.of()))
            for (Map<String, Object> c : (List<Map<String, Object>>) user.getOrDefault("credentials", List.of())) {
                if (!"otp".equals(c.get("type"))) continue;
                OtpRecord opened = new OtpRecord((String) c.get("secretData"), (String) c.get("credentialData")).open(keyring, (String) realm.get("id"), (String) user.get("id"));
                c.put("secretData", opened.secretData());
                c.put("credentialData", opened.credentialData());
            }
        String out = JsonSerialization.writeValueAsString(realm);
        if (out.contains(OtpKeyring.PREFIX)) throw new IllegalStateException("The export still holds an envelope (for example of a user of an external storage)");
        System.out.write(out.getBytes(StandardCharsets.UTF_8));
        System.out.flush();
    }
}
