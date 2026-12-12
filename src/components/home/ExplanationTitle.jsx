export default function ExplanationTitle({ id, title }) {
  const [lead, accent] = title.split("\n");
  return (
    <h2 id={id}>
      {lead}{accent && <>{" "}<strong>{accent}</strong></>}
    </h2>
  );
}
