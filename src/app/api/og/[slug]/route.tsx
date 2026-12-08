import { ImageResponse } from "next/og";
import fs from "node:fs/promises";
import path from "node:path";
import { getGuestWithCardBySlug } from "@/lib/db";

let cachedFont: Buffer | null = null;

async function getDevanagariFont(): Promise<Buffer> {
  if (cachedFont) return cachedFont;
  const fontPath = path.join(process.cwd(), "src", "assets", "fonts", "NotoSansDevanagari.ttf");
  cachedFont = await fs.readFile(fontPath);
  return cachedFont;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const found = await getGuestWithCardBySlug(slug);

  const guestName = found?.guest.name ?? "अतिथि";
  const groom = found?.card.groom ?? "शुभ विवाह";
  const bride = found?.card.bride ?? "निमंत्रण";
  const isEnglish = found?.card.language === "en";

  const fontData = await getDevanagariFont();

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#7A0F1B",
          padding: "36px",
          fontFamily: "NotoSansDevanagari",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#FFF6E5",
            border: "6px solid #D4A24C",
            borderRadius: "24px",
            padding: "40px 56px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "28px",
              color: "#7A0F1B",
              marginBottom: "22px",
            }}
          >
            {"॥ श्री गणेशाय नमः ॥"}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "48px",
              fontWeight: 700,
              color: "#3A0A10",
              marginBottom: "28px",
              lineHeight: 1.3,
            }}
          >
            {isEnglish
              ? `${guestName} ji, aap aamantrit hain`
              : `${guestName} जी, आप आमंत्रित हैं`}
          </div>

          <div
            style={{
              display: "flex",
              width: "260px",
              height: "3px",
              backgroundColor: "#D4A24C",
              marginBottom: "28px",
            }}
          />

          <div
            style={{
              display: "flex",
              fontSize: "42px",
              fontWeight: 700,
              color: "#7A0F1B",
            }}
          >
            {`${groom} & ${bride}`}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: "NotoSansDevanagari",
          data: fontData,
          style: "normal",
          weight: 400,
        },
      ],
    }
  );
}
