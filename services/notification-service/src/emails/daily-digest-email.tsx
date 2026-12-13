import { Button, Column, Heading, Row, Section, Text } from "react-email";
import { EmailLayout, styles } from "./email-layout.js";

export type DigestTask = {
  title: string;
  status: string;
  priority: string;
  dueDate: string | null;
  teamName: string;
};

export type DailyDigestEmailProps = {
  recipientName: string;
  date: string;
  tasks: DigestTask[];
  appUrl: string;
};

const STATUS_COLORS: Record<string, string> = {
  todo: "#71717a",
  in_progress: "#2563eb",
  blocked: "#dc2626",
};

export function DailyDigestEmail({ recipientName, date, tasks, appUrl }: DailyDigestEmailProps) {
  const blocked = tasks.filter((t) => t.status === "blocked").length;
  return (
    <EmailLayout preview={`${tasks.length} open tasks for ${date}`}>
      <Heading as="h1" style={styles.h1}>
        Good morning, {recipientName}
      </Heading>
      <Text style={styles.text}>
        You have <strong>{tasks.length}</strong> open task{tasks.length === 1 ? "" : "s"} today
        {blocked > 0 ? `, ${blocked} blocked` : ""}. Here is your list for {date}:
      </Text>
      <Section style={{ margin: "0 0 20px" }}>
        {tasks.map((task, i) => (
          <Row key={i} style={{ borderBottom: "1px solid #f4f4f5", padding: "10px 0" }}>
            <Column>
              <Text style={{ ...styles.text, margin: 0, color: "#18181b", fontWeight: 600 }}>
                {task.title}
              </Text>
              <Text style={styles.muted}>
                {task.teamName}
                {task.dueDate ? ` · due ${task.dueDate}` : ""}
              </Text>
            </Column>
            <Column align="right" style={{ width: "110px" }}>
              <Text
                style={{
                  ...styles.muted,
                  color: STATUS_COLORS[task.status] ?? "#71717a",
                  fontWeight: 600,
                }}
              >
                {task.status.replace("_", " ")}
              </Text>
            </Column>
          </Row>
        ))}
      </Section>
      <Button href={appUrl} style={styles.button}>
        Post your stand-up
      </Button>
    </EmailLayout>
  );
}

export default DailyDigestEmail;
