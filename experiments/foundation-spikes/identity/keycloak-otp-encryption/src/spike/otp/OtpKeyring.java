package spike.otp;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.GeneralSecurityException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Pattern;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import org.keycloak.util.JsonSerialization;

/**
 * AES-256-GCM envelopes for TOTP secrets, with keys from a file outside the database: {"primary": "k1", "keys": {"k1": "<base64, 32 bytes>"}}.
 * The context (realm, user and code parameters, see OtpRecord) is authenticated, so an envelope does not open for another person or with
 * other parameters. No message contains a key or a secret.
 */
final class OtpKeyring {
    static final String PREFIX = "otpenc.";
    private static final Pattern KEY_ID = Pattern.compile("[A-Za-z0-9_-]{1,32}");
    private static final int NONCE_BYTES = 12, TAG_BITS = 128;

    private final SecureRandom random = new SecureRandom();
    private final Map<String, SecretKeySpec> keys = new HashMap<>();
    private final String primary;

    /** @param primary id of the key for new envelopes; the other keys only open old ones */
    @SuppressWarnings("unchecked")
    static OtpKeyring load(String file) {
        if (file == null || file.isBlank()) throw new IllegalStateException("OTP keyring file is not configured");
        Map<String, Object> json;
        try {
            json = JsonSerialization.readValue(Files.readAllBytes(Path.of(file)), Map.class);
        } catch (IOException e) { // the cause may quote the file content
            throw new IllegalStateException("OTP keyring file is missing or is not valid JSON");
        }
        if (json == null || !(json.get("primary") instanceof String primary) || !(json.get("keys") instanceof Map<?, ?> keys)) throw new IllegalStateException("OTP keyring needs \"primary\" and \"keys\"");
        return new OtpKeyring(primary, (Map<String, Object>) keys);
    }

    private OtpKeyring(String primary, Map<String, Object> encoded) {
        for (Map.Entry<String, Object> e : encoded.entrySet()) {
            if (!KEY_ID.matcher(e.getKey()).matches()) throw new IllegalStateException("OTP keyring: invalid key id");
            byte[] raw;
            try {
                raw = Base64.getDecoder().decode(String.valueOf(e.getValue()));
            } catch (IllegalArgumentException x) {
                throw new IllegalStateException("OTP keyring: key " + e.getKey() + " is not base64");
            }
            if (raw.length != 32) throw new IllegalStateException("OTP keyring: key " + e.getKey() + " is not 32 bytes long");
            keys.put(e.getKey(), new SecretKeySpec(raw, "AES"));
        }
        if (!keys.containsKey(primary)) throw new IllegalStateException("OTP keyring: the primary key is missing");
        this.primary = primary;
    }

    static boolean isEnvelope(String value) {
        return value != null && value.startsWith(PREFIX);
    }

    boolean isPrimary(String envelope) {
        return envelope.startsWith(PREFIX + "v1." + primary + ".");
    }

    String encrypt(String secret, String... context) {
        byte[] nonce = new byte[NONCE_BYTES];
        random.nextBytes(nonce);
        try {
            byte[] sealed = cipher(Cipher.ENCRYPT_MODE, primary, nonce, context).doFinal(secret.getBytes(StandardCharsets.UTF_8));
            Base64.Encoder b64 = Base64.getUrlEncoder().withoutPadding();
            return PREFIX + "v1." + primary + "." + b64.encodeToString(nonce) + "." + b64.encodeToString(sealed);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("OTP secret could not be encrypted", e);
        }
    }

    String decrypt(String envelope, String... context) {
        String[] p = envelope == null ? new String[0] : envelope.split("\\.", -1);
        if (p.length != 5 || !PREFIX.equals(p[0] + ".") || !p[1].equals("v1")) throw new IllegalStateException("OTP secret is not a known envelope");
        if (!keys.containsKey(p[2])) throw new IllegalStateException("OTP secret was encrypted with a key that is not in the keyring");
        try {
            Base64.Decoder b64 = Base64.getUrlDecoder();
            byte[] nonce = b64.decode(p[3]);
            if (nonce.length != NONCE_BYTES) throw new IllegalStateException("OTP secret envelope is damaged");
            byte[] secret = cipher(Cipher.DECRYPT_MODE, p[2], nonce, context).doFinal(b64.decode(p[4]));
            return StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(secret)).toString();
        } catch (GeneralSecurityException | IllegalArgumentException | CharacterCodingException e) {
            throw new IllegalStateException("OTP secret does not open with this key for this person");
        }
    }

    private Cipher cipher(int mode, String keyId, byte[] nonce, String[] context) throws GeneralSecurityException {
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(mode, keys.get(keyId), new GCMParameterSpec(TAG_BITS, nonce));
        for (String part : new String[] {"keycloak-otp-secret", "v1", keyId}) authenticate(c, part);
        for (String part : context) authenticate(c, part);
        return c;
    }

    /** Length-prefixed, so parts cannot run into each other. */
    private static void authenticate(Cipher c, String part) {
        if (part == null) throw new IllegalStateException("OTP credential is incomplete (realm, person or code type is missing)");
        byte[] b = part.getBytes(StandardCharsets.UTF_8);
        c.updateAAD(ByteBuffer.allocate(4 + b.length).putInt(b.length).put(b).array());
    }
}
