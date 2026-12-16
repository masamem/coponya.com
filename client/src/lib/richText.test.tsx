import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { parseRichText, richToPlain, RichText, type CodeLinker } from "./richText";

describe("parseRichText", () => {
  it("keeps plain paragraphs as before", () => {
    expect(parseRichText("سطر أول\nسطر ثاني\n\nفقرة ثانية")).toEqual([
      { type: "p", text: "سطر أول\nسطر ثاني" },
      { type: "p", text: "فقرة ثانية" },
    ]);
  });

  it("reads headings, lists and tables", () => {
    const blocks = parseRichText([
      "### كيف تستخدم كود خصم نون؟",
      "1. انسخ الكود",
      "2. ألصقه في السلة",
      "",
      "- **فئات مستثناة:** بعض الماركات",
      "- كود للعملاء الجدد",
      "",
      "| القسم | أبرز ما فيه |",
      "| --- | --- |",
      "| الإلكترونيات | جوالات |",
      "| الجمال | عطور |",
    ].join("\n"));
    expect(blocks).toEqual([
      { type: "h3", text: "كيف تستخدم كود خصم نون؟" },
      { type: "ol", items: ["انسخ الكود", "ألصقه في السلة"] },
      { type: "ul", items: ["**فئات مستثناة:** بعض الماركات", "كود للعملاء الجدد"] },
      { type: "table", head: ["القسم", "أبرز ما فيه"], rows: [["الإلكترونيات", "جوالات"], ["الجمال", "عطور"]] },
    ]);
  });

  it("strips marks for plain text", () => {
    expect(richToPlain("### عنوان\n**مهم** في [كوبونيا](/stores)")).toBe("عنوان\nمهم في كوبونيا");
  });

  it("turns coupon codes into coupon links, also inside bold, whole words only", () => {
    const linker: CodeLinker = { codes: ["SNQNL"], render: (code, key) => <a key={key} href="/go/x">{code}</a> };
    const html = renderToStaticMarkup(<RichText text={"الكود **snqnl** يعطيك 20%\n- ألصق SNQNL هنا، لا SNQNLX"} linker={linker}/>);
    expect(html).toContain("<strong><a href=\"/go/x\">SNQNL</a></strong>");
    expect(html).toContain("ألصق <a href=\"/go/x\">SNQNL</a> هنا، لا SNQNLX");
    expect(renderToStaticMarkup(<RichText text="ألصق SNQNL"/>)).toBe("<p>ألصق SNQNL</p>");
  });
});
