# Testes do app-simples

Rodar a cada mudança no app, antes de enviar ao GitHub. Usam só pacientes fictícios.

Precisa do Node e do pacote `jsdom` (`npm install --prefix testes jsdom`; a pasta `node_modules` não vai para o GitHub).

- `node testes/testar.js app-simples a`: paciente, peso, alergia, bomba, SOAP e aviso de dose não verificada.
- `node testes/testar.js app-simples v`: abre todas as queixas e vai até o resultado, um caminho em cada.
- `node testes/testar.js app-simples d copias/app-simples-vN`: compara todas as doses com a cópia anterior, em todos os pesos. Se uma dose foi mudada com aprovação do médico, ela aparece como FALHA: conferir se é só ela.

O que não testam: se a dose está certa, a aparência da tela, o celular e a impressora.
