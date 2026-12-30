import type { ClientSubmission } from "@/lib/api";

export default function ClientStatus({
  status,
}: {
  status: ClientSubmission["status"];
}) {
  const complete = status === "submitted";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
        complete ? "bg-[#dcfce7] text-[#166534]" : "bg-[#fef3c7] text-[#92400e]"
      }`}
    >
      {complete ? "Problem shared" : "Interested, step 1 only"}
    </span>
  );
}
