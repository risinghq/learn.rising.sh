import { verificationUrl, type Credential } from "../lib/certificate";
import { BrandMark } from "./Icons";
import styles from "./CertificateSheet.module.css";

const DAY = new Intl.DateTimeFormat("en", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function issuedOn(credential: Credential): string {
  return DAY.format(new Date(credential.issuedAt));
}

export function CertificateSheet(props: { credential: Credential }) {
  return (
    <div class={styles.sheet}>
      <BrandMark />
      <p class={styles.lead}>This certifies that</p>
      <h1>{props.credential.name}</h1>
      <p class={styles.lead}>has completed every lesson and exercise of</p>
      <h2>{props.credential.title}</h2>
      <p class={styles.date}>{issuedOn(props.credential)}</p>
      <p class={styles.issuer}>rising.sh / Learn</p>
      <p class={styles.verify}>
        Verify at {verificationUrl(props.credential.id).replace("https://", "")}
      </p>
    </div>
  );
}
