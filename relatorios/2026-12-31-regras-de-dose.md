# Regras de segurança das doses: o que o app-simples não cumpre, 31/12/2026

Conferência por programa das 953 caixas de remédio diferentes. Verificou se há fonte e limite, não se cada dose está certa. **Nada foi corrigido ainda.** As regras estão no `CLAUDE.md`, em "Skills healthcare-* e segurança das doses".

## Regra 1. "Dose não verificada": não cumpre
- O aviso não existe no app. Toda caixa termina com "A conferir", tenha fonte ou não.
- 95 caixas sem fonte mostram a dose com o mesmo destaque das outras (fontes `r`: 33, `conf`: 37, `prat`: 25). Exemplos: sulfato de magnésio, cefepima e hidrocortisona creme no adulto; vancomicina, clindamicina e salina a 3% na criança.
- Receita: 771 itens trazem dose, e nenhum mostra fonte ou aviso na tela.

## Regra 2. Máximo por tomada e por dia separados: não cumpre
- Não existe campo para nenhum dos dois. Quando há limite, está solto no texto ou embutido na conta.
- Poucas caixas citam máximo por dia (paracetamol, diazepam, haloperidol). Dipirona e ibuprofeno do adulto não citam.
- Algumas doses por peso sobem sem teto declarado. Com 150 kg: enoxaparina 150 mg; heparina subcutânea 50.000 U. Pode estar certo, mas o app não diz se há limite.

## Regra 3. Alertas: cumpre em parte
- Nenhum alerta bloqueia a tela.
- O vermelho de alerta aparece em coisa que não é grave: falta do telefone da unidade, CRM de outro estado, peso estimado pela idade.
- Bomba: dose digitada acima do máximo só mostra aviso, e os mL/h são calculados mesmo assim. Decisão do médico: bloquear até confirmar?

## Regra 4. Fonte citada: não cumpre
- Além das 95 sem fonte, 54 caixas têm fonte com pendência (como "ano não confirmado") e 77 citam fonte sem ano e sem avisar.
- 94 linhas de conduta com dose ou volume vêm só de "raciocínio clínico". Em 7 não aparece o aviso de falta de fonte (exemplos: oxigênio da cefaleia, alívio do derrame pleural).
- Doses soltas no texto, sem fonte ao lado: ceftriaxona na leptospirose grave, rifampicina para contato de meningite.
- Nenhuma dose veio dos exemplos das skills.

## Peso em paciente novo (pedido do médico em 31/12/2026): não cumpre
- Hoje o adulto novo abre com 70 kg já preenchido, e as doses por peso saem calculadas com esse valor. Vale também para a bomba.
- Como deve ficar: peso em branco no paciente novo, pedido antes de calcular qualquer dose por peso.
