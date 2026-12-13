import { Button, Heading, Section, Text } from "react-email";
import { EmailLayout, styles } from "./email-layout.js";

export type InviteEmailProps = {
  invitedByName: string;
  acceptUrl: string;
};

export function InviteEmail({ invitedByName, acceptUrl }: InviteEmailProps) {
  return (
    <EmailLayout preview={`${invitedByName} invited you to StandUp`}>
      <Heading as="h1" style={styles.h1}>
        You're invited to StandUp
      </Heading>
      <Text style={styles.text}>
        <strong>{invitedByName}</strong> invited you to join your team's daily stand-ups. See
        your tasks, post updates and keep the sprint moving.
      </Text>
      <Section style={{ margin: "24px 0" }}>
        <Button href={acceptUrl} style={styles.button}>
          Accept invite
        </Button>
      </Section>
      <Text style={styles.muted}>
        Sign in with Google or set a password using this email address. The link expires in 7
        days.
      </Text>
    </EmailLayout>
  );
}

export default InviteEmail;
