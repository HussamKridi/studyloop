import type { Metadata } from "next";

export const metadata: Metadata = { title: "Normas de la comunidad", alternates: { canonical: "/normas" } };

const RULES = [
  ["Solo material educativo", "StudyLoop es exclusivamente para productos relacionados con el estudio: libros, apuntes propios, papelería, tecnología, material universitario, mochilas e idiomas."],
  ["Nada de piratería", "Está prohibido vender libros pirateados, fotocopias de libros, PDF protegidos por derechos de autor y cualquier copia no autorizada de material académico."],
  ["Nada de exámenes filtrados", "No se permite vender exámenes filtrados, soluciones de evaluaciones en curso ni material que facilite el fraude académico."],
  ["Apuntes de elaboración propia", "Puedes vender tus propios apuntes y resúmenes. No vendas apuntes de otras personas ni material del profesorado sin autorización."],
  ["Descripciones honestas", "Indica el estado real del producto y muestra fotos propias. Los anuncios engañosos se retirarán."],
  ["Respeto y seguridad", "Trata a los demás con respeto. Nunca compartas contraseñas ni datos bancarios por mensaje y queda en lugares públicos para las entregas en persona."],
];

export default function RulesPage() {
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">Normas de la comunidad</h1>
      <p className="mt-2 text-ink-500">Para que StudyLoop sea un lugar seguro y útil para todo el mundo.</p>
      <ol className="mt-8 space-y-4">
        {RULES.map(([t, d], i) => (
          <li key={t} className="flex gap-4 rounded-2xl border border-ink-100 p-5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 font-bold text-brand-700">{i + 1}</span>
            <div><h2 className="font-bold">{t}</h2><p className="mt-1 text-sm text-ink-600">{d}</p></div>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-sm text-ink-500">Puedes denunciar cualquier anuncio o usuario que incumpla estas normas desde su página. El equipo de moderación revisa todas las denuncias.</p>
    </div>
  );
}
