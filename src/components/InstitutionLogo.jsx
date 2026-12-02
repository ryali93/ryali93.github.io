import { Building2 } from "lucide-react";

export const logoFiles = {
  ANA: "ana",
  INEI: "inei",
  SENAMHI: "senamhi",
  INGEMMET: "ingemmet",
  SERNANP: "sernanp",
  SERFOR: "serfor",
  UNMSM: "unmsm",
  UPCH: "upch",
  PUCP: "pucp",
  "USAL / TIDOP": "usal",
};

export default function InstitutionLogo({ organization }) {
  const file = logoFiles[organization];
  return (
    <span className="institution-logo" data-institution={file} aria-hidden="true">
      {file
        ? <img src={`${import.meta.env.BASE_URL}assets/institutions/${file}.png`} alt="" loading="lazy" decoding="async" />
        : <Building2 size={21} strokeWidth={1.7} />}
    </span>
  );
}
