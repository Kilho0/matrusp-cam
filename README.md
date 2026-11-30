MatrUSP do CAM
==============

Cópia do [MatrUSP](https://github.com/trqt/matrusp) adaptada à identidade visual do
CAM (Centro Acadêmico de Mecânica e Mecatrônica da Poli-USP), para ser servida como
arquivo estático pelo portal do CAM, em `/static/matrusp/`.

O que muda em relação ao original:

- tema do CAM (vermelho `#7F0102` e verde `#92b528`, títulos em Impact, texto em Arial),
  em `styles/css/application.css` e `styles/css/cam.css`; logo do CAM no lugar do camelo;
- os dados das disciplinas vêm de `https://trqt.github.io/matrusp/db/` (definido em
  `MATRUSP_DB_URL`, em `js/dbhelpers.js`), então esta cópia não precisa hospedar o `db/`;
- sem service worker, appcache nem manifest, que assumiam a raiz do domínio;
- sem salvar/carregar grade no servidor (`php/save.php`) nem Google Agenda; continuam
  o salvamento automático no navegador, o link com a grade embutida, o arquivo `.matrusp`,
  o `.ics` e o PDF;
- a janela "carregue a grade do seu curso" já abre na Poli, em Engenharia Mecânica.

Para atualizar a cópia do portal, copie `index.html`, `js/`, `styles/css/`,
`styles/webfonts/fa-*`, as imagens usadas e `LICENSE` para `portal/static/matrusp/`.

Licença AGPL-3.0 (veja `LICENSE`). Créditos aos [contribuidores](CONTRIBUTORS.md) do MatrUSP.

README original
---------------

 MATRUSP TCC 2016
================

Branch voltada para o _re_-desenvolvimento do MatrUSP.

| [Versão atual] | [Versão anterior] | [Documentação] |
|:--------------:|:-----------------:|:--------------:|

[Versão atual]: http://bcc.ime.usp.br/matrusp/
[Versão anterior]: http://bcc.ime.usp.br/matrusp_v1/
[Documentação]: http://matrusp.github.io/matrusp/js/docs/

Envolva-se
----------
Veja como [contribuir](https://github.com/matrusp/matrusp/wiki/Contribute) para o repositório.

Ou [navegue](https://github.com/matrusp/matrusp/wiki) pela Wiki do projeto.

Conheça os [contribuidores](CONTRIBUTORS.md) que tornaram o MatrUSP uma realidade.


FAQ
---

 - *Como o MatrUSP funciona?*

    Todo dia à meia-noite, nós rodamos um [script Python](py/parse_usp.py) que varre o JupiterWeb em busca de
    oferecimentos de disciplinas. Os dados são processados e convertidos em um arquivo JSON
    que é salvo em disco no servidor. Quando um usuário acessa o MatrUSP, transmitimos este arquivo.
    Toda a lógica de combinações de disciplinas é feita no cliente.
    
