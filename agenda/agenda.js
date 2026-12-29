const validade = document.getElementById("validity");
const fimDaOferta = Date.parse("2027-01-01T00:00:00-03:00");
const diasRestantes = Math.ceil((fimDaOferta - Date.now()) / 86400000);

if (diasRestantes > 0) {
  const prazo = diasRestantes === 1 ? "último dia" : `faltam ${diasRestantes} dias`;
  validade.textContent = `Valores válidos até 31/12/2026 — ${prazo} · entrada de 20% para reservar a vaga`;
} else {
  validade.textContent = "Entrada de 20% para reservar a vaga · confirme os valores atuais no WhatsApp";
}
