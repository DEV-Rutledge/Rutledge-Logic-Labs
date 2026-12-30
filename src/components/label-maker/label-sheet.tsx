import type { BuiltLabel } from "@/services/label-maker/types";
import { paddingIn } from "@/services/label-maker/fit";
import { sizeById } from "@/services/label-maker/sizes";
import type { LabelSizeId } from "@/services/label-maker/types";

export function LabelFace({
  label,
  sizeId,
  bodyPt,
  statementPt,
  cutGuides,
}: {
  label: BuiltLabel;
  sizeId: LabelSizeId;
  bodyPt: number;
  statementPt: number;
  cutGuides: boolean;
}) {
  const size = sizeById(sizeId);
  const pad = paddingIn(size);
  return (
    <article
      className="label-face"
      style={{
        width: `${size.widthIn}in`,
        height: `${size.heightIn}in`,
        padding: `${pad}in`,
        boxSizing: "border-box",
        overflow: "hidden",
        background: "#fff",
        color: "#000",
        outline: cutGuides ? "0.5pt dashed #888" : "none",
        outlineOffset: "-0.5pt",
      }}
    >
      {label.lines.map((line, i) => (
        <p
          key={`${line.kind}-${i}`}
          className={line.kind === "statement" ? "label-statement" : undefined}
          style={{
            margin: 0,
            marginTop: i === 0 ? 0 : "0.04in",
            fontSize: `${line.kind === "statement" ? statementPt : bodyPt}pt`,
            lineHeight: 1.2,
            fontWeight: line.kind === "name" || line.kind === "title" || line.kind === "statement" ? 600 : 400,
            overflowWrap: "anywhere",
          }}
        >
          {line.text}
        </p>
      ))}
    </article>
  );
}

export function LabelSheet({
  label,
  sizeId,
  bodyPt,
  statementPt,
  cutGuides,
  copiesOnSheet,
}: {
  label: BuiltLabel;
  sizeId: LabelSizeId;
  bodyPt: number;
  statementPt: number;
  cutGuides: boolean;
  copiesOnSheet: number;
}) {
  const size = sizeById(sizeId);
  const cells = Array.from({ length: size.perSheet }, (_, i) => i < copiesOnSheet);
  return (
    <div
      className="label-sheet"
      style={{
        width: "8in",
        height: "10.5in",
        display: "grid",
        gridTemplateColumns: `repeat(${size.columns}, ${size.widthIn}in)`,
        gridTemplateRows: `repeat(${size.rows}, ${size.heightIn}in)`,
        justifyContent: "center",
        alignContent: "center",
        background: "#fff",
      }}
    >
      {cells.map((filled, i) =>
        filled ? (
          <LabelFace
            key={i}
            label={label}
            sizeId={sizeId}
            bodyPt={bodyPt}
            statementPt={statementPt}
            cutGuides={cutGuides}
          />
        ) : (
          <div
            key={i}
            aria-hidden="true"
            style={{
              width: `${size.widthIn}in`,
              height: `${size.heightIn}in`,
              outline: cutGuides ? "0.5pt dashed #ccc" : "none",
              outlineOffset: "-0.5pt",
            }}
          />
        ),
      )}
    </div>
  );
}
