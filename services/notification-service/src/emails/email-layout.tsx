import type { ReactNode } from "react";
import { Body, Container, Head, Hr, Html, Preview, Section, Text } from "react-email";

/** Shared frame for every StandUp email. */
export function EmailLayout(props: { preview: string; children: ReactNode }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{props.preview}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Section style={styles.header}>
            <Text style={styles.logo}>
              <span style={styles.logoMark}>●</span> StandUp
            </Text>
          </Section>
          <Section style={styles.card}>{props.children}</Section>
          <Hr style={styles.hr} />
          <Text style={styles.footer}>
            You get this email because you are part of a StandUp team. Manage email settings in
            your profile.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export const styles = {
  body: {
    backgroundColor: "#f4f4f7",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    margin: 0,
    padding: "32px 0",
  },
  container: { maxWidth: "560px", margin: "0 auto" },
  header: { padding: "0 8px 16px" },
  logo: { fontSize: "18px", fontWeight: 700, color: "#18181b", margin: 0 },
  logoMark: { color: "#6d5efc" },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "32px",
    border: "1px solid #e4e4e7",
  },
  h1: { fontSize: "22px", fontWeight: 700, color: "#18181b", margin: "0 0 12px" },
  text: { fontSize: "15px", lineHeight: "24px", color: "#3f3f46", margin: "0 0 16px" },
  muted: { fontSize: "13px", lineHeight: "20px", color: "#71717a", margin: 0 },
  button: {
    backgroundColor: "#6d5efc",
    color: "#ffffff",
    borderRadius: "10px",
    padding: "12px 22px",
    fontSize: "15px",
    fontWeight: 600,
    textDecoration: "none",
    display: "inline-block",
  },
  pill: {
    display: "inline-block",
    borderRadius: "999px",
    padding: "2px 10px",
    fontSize: "12px",
    fontWeight: 600,
    backgroundColor: "#eef0ff",
    color: "#4b3fd6",
  },
  hr: { borderColor: "#e4e4e7", margin: "24px 0 12px" },
  footer: { fontSize: "12px", color: "#a1a1aa", textAlign: "center" as const, margin: 0 },
};
