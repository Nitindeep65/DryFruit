/**
 * What is taken off for many boxes. A money promise: the owner decides whether it stays.
 * To take it off the site, delete this file and its two lines in page.tsx.
 */
const steps = [
  { boxes: "1–9 boxes", discount: "0%" },
  { boxes: "10–24 boxes", discount: "8%" },
  { boxes: "25–49 boxes", discount: "12%" },
  { boxes: "50+ boxes", discount: "18%" },
];

export function BulkPrices() {
  return (
    <table className="w-full text-base text-walnut">
      <caption className="mb-3 text-left font-heading text-2xl">More boxes, lower price</caption>
      <thead>
        <tr className="border-b border-walnut/20 text-left text-sm text-muted-foreground">
          <th scope="col" className="py-2 font-medium">Boxes in one order</th>
          <th scope="col" className="py-2 text-right font-medium">Discount</th>
        </tr>
      </thead>
      <tbody className="tabular-nums">
        {steps.map((step) => (
          <tr key={step.boxes} className="border-b border-walnut/20">
            <th scope="row" className="py-3 text-left font-normal">{step.boxes}</th>
            <td className="py-3 text-right font-semibold">{step.discount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
