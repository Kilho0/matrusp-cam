// Sem service worker nesta versão: ela é servida como arquivo estático num subcaminho
// (/static/matrusp/) do portal do CAM, e o cache do serviceworker.js original assumia a raiz.

var dbworker = new Worker("js/dbupdate.js");

var matrusp_current_state_version = 7;

var state = new State();
var ui = new UI();
var searchBox = new SearchBox();
var courseBox = new CourseBox();
var shareBox = new ShareBox();
var printBox = new PrintBox();

dbworker.onmessage = e => {
  ui.setLoadingBar(e.data);
  if (e.data == 1) {
    searchBox.populateOptions();
  }
}

var params = new URLSearchParams(this.location.search);
try{
  if(params && params.has("data")) {
    state.load(JSON.parse(atob(params.get("data"))));
  }
  else if(params && params.has("id")) {
    // Links "?id=" dependiam do salvamento no servidor (php/save.php), que não existe aqui.
    ui.showBanner("Esta versão não guarda grades no servidor. Peça um link novo ou o arquivo da grade.", 4000);
    if (localStorage.getItem('state'))
      state.load(JSON.parse(localStorage.getItem('state')));
    else state.load();
  }
  else if (localStorage.getItem('state'))
    state.load(JSON.parse(localStorage.getItem('state')));
  else state.load();
  
  history.replaceState(history.state, document.title, this.location.pathname);
}
catch(e) {
  ui.showBanner("Ocorreu um erro e não foi possível carregar sua grade.", 2000);
  if (localStorage.getItem('state'))
    state.load(JSON.parse(localStorage.getItem('state')));
  else state.load();
}

state.saveOnLocalStorage();

setTimeout(function() { ui.scrollActiveCombinationToView() }, 100);