package spike.otp;

import java.io.IOException;
import java.util.Arrays;
import org.keycloak.models.credential.OTPCredentialModel;
import org.keycloak.models.credential.dto.OTPCredentialData;
import org.keycloak.models.credential.dto.OTPSecretData;
import org.keycloak.util.JsonSerialization;

/**
 * The two JSON columns of an OTP credential. A sealed record holds an envelope as its secret and a secret encoding that only this
 * extension knows. Without that mark, Keycloak's built-in provider would use the text of the envelope as the seed, and everyone who can
 * read the database could compute valid codes; with it, the built-in provider fails. Code type, digits, period, algorithm and original
 * encoding are authenticated. Messages never contain a value.
 */
record OtpRecord(String secretData, String credentialData) {
    private static final String MARK = "otpenc:";

    /** True for a sealed record, false for a plain one; a mixture of both is an error. */
    boolean isSealed() {
        boolean envelope = OtpKeyring.isEnvelope(secret()), marked = isMarked(data());
        if (envelope != marked) throw new IllegalStateException("OTP secret and its encoding mark do not belong together");
        return envelope;
    }

    boolean isPrimary(OtpKeyring keyring) {
        return keyring.isPrimary(secret());
    }

    OtpRecord seal(OtpKeyring keyring, String realmId, String userId) {
        OTPCredentialData d = data();
        String secret = secret();
        if (isSealed()) throw new IllegalStateException("OTP secret is already sealed");
        if (!OTPCredentialModel.TOTP.equals(d.getSubType())) throw new IllegalStateException("Only TOTP is supported");
        if (secret == null || secret.isEmpty()) throw new IllegalStateException("OTP secret is empty");
        return of(keyring.encrypt(secret, context(d, d.getSecretEncoding(), realmId, userId)), d, MARK + (d.getSecretEncoding() == null ? "" : d.getSecretEncoding()));
    }

    OtpRecord open(OtpKeyring keyring, String realmId, String userId) {
        if (!isSealed()) throw new IllegalStateException("OTP secret is not encrypted");
        OTPCredentialData d = data();
        String encoding = d.getSecretEncoding().substring(MARK.length());
        encoding = encoding.isEmpty() ? null : encoding;
        return of(keyring.decrypt(secret(), context(d, encoding, realmId, userId)), d, encoding);
    }

    /** Same secret and parameters, however the JSON is written. */
    boolean sameAs(OtpRecord other) {
        OTPCredentialData a = data(), b = other.data();
        return secret().equals(other.secret()) && a.getCounter() == b.getCounter() && Arrays.equals(context(a, a.getSecretEncoding(), "", ""), context(b, b.getSecretEncoding(), "", ""));
    }

    private static String[] context(OTPCredentialData d, String encoding, String realmId, String userId) {
        return new String[] {realmId, userId, d.getSubType(), String.valueOf(d.getDigits()), String.valueOf(d.getPeriod()), String.valueOf(d.getAlgorithm()), encoding == null ? "" : encoding};
    }

    private static OtpRecord of(String secret, OTPCredentialData d, String encoding) {
        try {
            return new OtpRecord(JsonSerialization.writeValueAsString(new OTPSecretData(secret)),
                JsonSerialization.writeValueAsString(new OTPCredentialData(d.getSubType(), d.getDigits(), d.getCounter(), d.getPeriod(), d.getAlgorithm(), encoding)));
        } catch (IOException e) {
            throw new IllegalStateException("OTP credential could not be written");
        }
    }

    private static boolean isMarked(OTPCredentialData d) {
        return d.getSecretEncoding() != null && d.getSecretEncoding().startsWith(MARK);
    }

    private String secret() {
        return read(secretData, OTPSecretData.class).getValue();
    }

    private OTPCredentialData data() {
        return read(credentialData, OTPCredentialData.class);
    }

    private static <T> T read(String json, Class<T> type) {
        T value = null;
        try {
            if (json != null) value = JsonSerialization.readValue(json, type);
        } catch (IOException e) { // falls through: the message of the parser may quote the secret
        }
        if (value == null) throw new IllegalStateException("OTP credential is not valid JSON");
        return value;
    }
}
