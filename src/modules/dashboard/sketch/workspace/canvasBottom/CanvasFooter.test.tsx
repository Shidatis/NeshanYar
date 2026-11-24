import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { INumberFieldProps } from "st/components/Form/StepperInput";
import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { screenToDocument } from "@/modules/dashboard/sketch/application/viewport/viewport";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import type { SketchDocument } from "@/modules/dashboard/sketch/domain/documents";
import CanvasFooter from "./CanvasFooter";

const capture = vi.hoisted(() => ({ props: null as INumberFieldProps | null }));
vi.mock("st/components/Form/StepperInput", () => ({
  default: (props: INumberFieldProps) => {
    capture.props = props;
    return null;
  },
}));

describe("Footer Zoom integration", () => {
  const document: SketchDocument = {
    id: "footer",
    schemaVersion: 1,
    name: "Footer",
    displayUnit: "mm",
    page: { width: 800, height: 600 },
    customFonts: [],
    items: [
      rectangleDefinition.create({
        id: "outside",
        center: { x: -150, y: 100 },
      }),
    ],
  };

  it("commits 100 to 200 to 50 to 100 around canvas center without changing document or history", () => {
    const session = createSketchSession(document);
    const size = { width: 1200, height: 900 };
    session.updateCanvasSize(size);
    session.viewportStore.pan(70, -30);
    const anchor = { x: size.width / 2, y: size.height / 2 };
    const center = screenToDocument(session.viewportStore.getState(), anchor);
    for (const percent of [200, 50, 100]) {
      renderToStaticMarkup(
        <CanvasFooter
          zoomPercent={session.viewportStore.getState().zoom * 100}
          onZoomChange={(value) =>
            session.viewportStore.zoomAt(value / 100, anchor)
          }
        />,
      );
      capture.props!.onChange(percent);
      expect(session.viewportStore.getState().zoom).toBe(percent / 100);
      const actualCenter = screenToDocument(
        session.viewportStore.getState(),
        anchor,
      );
      expect(actualCenter.x).toBeCloseTo(center.x, 10);
      expect(actualCenter.y).toBeCloseTo(center.y, 10);
      const html = renderToStaticMarkup(<CanvasFooter zoomPercent={percent} />);
      expect(html).toContain(percent + "%");
      expect(capture.props!.value).toBe(percent);
    }
    expect(session.documentStore.getState().getDocument()).toBe(document);
    expect(session.documentStore.getState().history.past).toHaveLength(0);
  });

  it("uses current programmatic zoom for both displays and enables controlled editing", () => {
    const session = createSketchSession(document);
    session.viewportStore.zoomAt(1.25, { x: 600, y: 450 });
    const html = renderToStaticMarkup(
      <CanvasFooter
        zoomPercent={session.viewportStore.getState().zoom * 100}
      />,
    );
    expect(html).toContain("125%");
    expect(capture.props!.value).toBe(125);
    expect(capture.props!.syncInputWithValue).toBe(true);
    expect(capture.props!.min).toBe(5);
    expect(capture.props!.max).toBe(3200);
  });

  it.each([null, undefined, NaN, Infinity, -Infinity, 0, -10])(
    "rejects invalid value %s",
    (value) => {
      const onZoomChange = vi.fn();
      renderToStaticMarkup(
        <CanvasFooter zoomPercent={100} onZoomChange={onZoomChange} />,
      );
      capture.props!.onChange(value);
      expect(onZoomChange).not.toHaveBeenCalled();
    },
  );

  it.each([
    [1, 5],
    [5000, 3200],
  ])("clamps %s to %s", (value, expected) => {
    const onZoomChange = vi.fn();
    renderToStaticMarkup(<CanvasFooter onZoomChange={onZoomChange} />);
    capture.props!.onChange(value);
    expect(onZoomChange).toHaveBeenCalledWith(expected);
  });
});
