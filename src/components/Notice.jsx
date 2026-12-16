import { AlertCircle, CheckCircle2, Info } from "lucide-react";

const styles = {
  error: "notice-error",
  success: "notice-success",
  info: "notice-info",
};

export default function Notice({ kind = "info", children }) {
  const Icon = kind === "error" ? AlertCircle : kind === "success" ? CheckCircle2 : Info;
  return (
    <div className={`notice ${styles[kind]}`} role={kind === "error" ? "alert" : "status"}>
      <Icon size={18} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
