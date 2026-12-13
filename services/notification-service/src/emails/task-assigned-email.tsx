import { Button, Heading, Section, Text } from "react-email";
import { EmailLayout, styles } from "./email-layout.js";

export type TaskAssignedEmailProps = {
  recipientName: string;
  assignedByName: string;
  teamName: string;
  title: string;
  dueDate: string | null;
  boardUrl: string;
};

export function TaskAssignedEmail(props: TaskAssignedEmailProps) {
  return (
    <EmailLayout preview={`New task: ${props.title}`}>
      <Text style={styles.pill}>{props.teamName}</Text>
      <Heading as="h1" style={{ ...styles.h1, marginTop: "12px" }}>
        You have a new task
      </Heading>
      <Text style={styles.text}>
        Hi {props.recipientName}, <strong>{props.assignedByName}</strong> assigned you:
      </Text>
      <Section
        style={{
          border: "1px solid #e4e4e7",
          borderLeft: "4px solid #6d5efc",
          borderRadius: "10px",
          padding: "14px 16px",
          margin: "0 0 20px",
        }}
      >
        <Text style={{ ...styles.text, fontWeight: 600, color: "#18181b", margin: 0 }}>
          {props.title}
        </Text>
        {props.dueDate ? <Text style={styles.muted}>Due {props.dueDate}</Text> : null}
      </Section>
      <Button href={props.boardUrl} style={styles.button}>
        Open task board
      </Button>
    </EmailLayout>
  );
}

export default TaskAssignedEmail;
