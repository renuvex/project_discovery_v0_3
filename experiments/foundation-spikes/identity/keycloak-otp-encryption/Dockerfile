# Compiles the extension against the jars of the pinned Keycloak image; no dependency is downloaded.
# docker build --output keycloak-otp-encryption/dist keycloak-otp-encryption
FROM quay.io/keycloak/keycloak:26.8.3@sha256:d4b6ba7b426d96b94d4b47d631d6eaa435c86a4857785491522aec92c51bc222 AS keycloak
FROM eclipse-temurin:21-jdk@sha256:a23dfdaf46f0fed2a5332565fe504fc02cfe0149ca68f6a58722ab96020cf68d AS build
COPY --from=keycloak /opt/keycloak/lib/lib/main /keycloak
COPY src /src
RUN mkdir /out && javac --release 21 -Xlint:all,-processing,-classfile,-serial -cp '/keycloak/*' -d /classes $(find /src -name '*.java') \
 && cp -r /src/META-INF /classes/ && jar --create --file /out/otp-encryption.jar --date 2026-12-18T00:00:00Z -C /classes .

# Server image with the extension built in: "start --optimized" refuses to start when the file is missing or changed.
# docker build --target server -t <tag> keycloak-otp-encryption
FROM keycloak AS server
COPY --from=build /out/ /opt/keycloak/providers/
# Build-time settings: the file vault for the keystore password, and no key generators, so no realm key is ever written to the database.
# The first start on an empty database needs the generators (it creates the realm "master"); use the plain image for that step.
ENV KC_DB=postgres KC_VAULT=file \
    KC_SPI_KEYS__RSA_GENERATED__ENABLED=false KC_SPI_KEYS__RSA_ENC_GENERATED__ENABLED=false KC_SPI_KEYS__HMAC_GENERATED__ENABLED=false \
    KC_SPI_KEYS__AES_GENERATED__ENABLED=false KC_SPI_KEYS__ECDSA_GENERATED__ENABLED=false KC_SPI_KEYS__ECDH_GENERATED__ENABLED=false \
    KC_SPI_KEYS__EDDSA_GENERATED__ENABLED=false
RUN /opt/keycloak/bin/kc.sh build

FROM scratch
COPY --from=build /out /
