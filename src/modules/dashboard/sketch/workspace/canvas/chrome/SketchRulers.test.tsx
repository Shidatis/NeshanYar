import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import SketchRulers from "./SketchRulers";

describe("SketchRulers", () => {
  it("renders both axes with document-origin labels in the display unit", () => {
    const html = renderToStaticMarkup(
      <SketchRulers
        viewport={{ zoom: 1, offsetX: 400, offsetY: 50 }}
        width={800}
        height={600}
        unit="mm"
      />,
    );
    expect(html).toContain('data-ruler-axis="horizontal"');
    expect(html).toContain('data-ruler-axis="vertical"');
    expect(html).toContain(">mm<");
    // Origin (0) and negative coordinates left of / above the page.
    expect(html).toMatch(/>0</);
    expect(html).toMatch(/>-\d/);
  });

  it("switches labels with the unit and zoom", () => {
    const cm = renderToStaticMarkup(
      <SketchRulers viewport={{ zoom: 4, offsetX: 0, offsetY: 0 }} width={800} height={600} unit="cm" />,
    );
    expect(cm).toContain(">cm<");
    const inch = renderToStaticMarkup(
      <SketchRulers viewport={{ zoom: 0.25, offsetX: 0, offsetY: 0 }} width={800} height={600} unit="inch" />,
    );
    expect(inch).toContain(">in<");
  });

  it("does not throw on an invalid viewport", () => {
    expect(() =>
      renderToStaticMarkup(
        <SketchRulers viewport={{ zoom: 0, offsetX: 0, offsetY: 0 }} width={10} height={10} unit="mm" />,
      ),
    ).not.toThrow();
  });
});
