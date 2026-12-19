package spike.otp;

import org.keycloak.Config;
import org.keycloak.credential.OTPCredentialProvider;
import org.keycloak.credential.OTPCredentialProviderFactory;
import org.keycloak.models.KeycloakSession;

/** Takes the place of the built-in provider "keycloak-otp" (same id, higher order). Keycloak does not start without a usable keyring. */
public class EncryptedOtpCredentialProviderFactory extends OTPCredentialProviderFactory {
    private OtpKeyring keyring;

    @Override
    public void init(Config.Scope config) {
        keyring = OtpKeyring.load(config.get("keyring-file"));
    }

    @Override
    public OTPCredentialProvider create(KeycloakSession session) {
        return new EncryptedOtpCredentialProvider(session, keyring);
    }

    @Override
    public int order() {
        return 100;
    }
}
