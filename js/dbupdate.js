self.importScripts("libs/dexie.min.js");
self.importScripts("dbhelpers.js");


self.progress = 0;
self.addProgress = function(prog) {
  self.progress += prog;
  self.postMessage(self.progress);
}
self.setProgress = function(prog) {
  self.progress = prog;
  self.postMessage(self.progress);
}

if(!navigator.onLine) {
  self.setProgress(1);
  self.close();
}
/**
 * Busca um arquivo do banco em MATRUSP_DB_URL (outro domínio).
 *
 * O original mandava o cabeçalho If-None-Match, mas isso exige uma requisição preflight
 * (OPTIONS) que o GitHub Pages recusa, e o ETag não fica visível por CORS. Por isso o
 * pedido vai sem cabeçalhos extras e com cache: 'no-cache' (o próprio navegador revalida
 * com o servidor e reaproveita o que já baixou). A versão é identificada pelo
 * Last-Modified, que é visível por CORS; se for igual à guardada, nada é reprocessado.
 *
 * @returns {Promise<{response: Response, version: string}|null>} null quando não mudou
 */
async function fetchDBFile(file, metadataKey) {
  var savedVersion = await matruspDB.metadata.get(metadataKey);
  var response = await fetch(MATRUSP_DB_URL + file, {method: 'GET', cache: 'no-cache'});
  if(!response.ok)
    throw new Error(`O servidor respondeu ${response.status} ao pedir ${file}`);

  var version = response.headers.get('Last-Modified') || '';
  if(version && savedVersion === version)
    return null;
  return {response: response, version: version};
}

var dbPromise = fetchDBFile('db.json', 'versao-db').then(async (result) => {
  if(!result) return;

  // Atualiza o IndexedDB e guarda a nova versão no fim
  self.addProgress(0.1);
  await Promise.all([matruspDB.trigrams.clear(),matruspDB.lectures.clear()]);
  await loadLectures (await result.response.json());
  await matruspDB.metadata.put(result.version,"versao-db");
});

var coursesPromise = fetchDBFile('cursos.json', 'versao-cursos').then(async (result) => {
  if(!result) return;

  self.postMessage(0.1);
  await matruspDB.courses.clear();
  await matruspDB.courses.bulkPut(await result.response.json());
  await matruspDB.metadata.put(result.version,"versao-cursos");
});

var campiPromise = fetchDBFile('campi.json', 'versao-campi').then(async (result) => {
  if(!result) return;

  self.addProgress(0.1);
  await matruspDB.campi.clear();
  var campi = await result.response.json();
  await matruspDB.campi.bulkPut(Object.values(campi), Object.keys(campi));
  await matruspDB.metadata.put(result.version,"versao-campi");
});

Promise.all([dbPromise,coursesPromise,campiPromise]).then(() => {
  self.postMessage(1);
  self.close();
}).catch(e => { 
  console.error(e); 
  self.postMessage(1); 
  self.close(); 
});

function loadLectures (lectures) {
  self.addProgress(0.1);
  var trigrams = { length: 0 }; // Trigram list with property length used in weighting

  // Adds a trigram from a lecture to the list
  function addToTrigramList(trigram, lecture) {
    if (!trigrams[trigram]) {
      trigrams[trigram] = {
        length: 0
      };
    }
    if (!trigrams[trigram][lecture.codigo]) {
      trigrams[trigram][lecture.codigo] = 0;
    }
    trigrams[trigram][lecture.codigo]++;
    trigrams[trigram].length++;
    trigrams.length++;
  }

  //Iterate each schedule of each lecture to obtain lecture's timeframes
  lectures.forEach(lecture => {
    var timeframes = new Set();
    if(!lecture.turmas) return;
    lecture.turmas.forEach(classroom => {
      if(!classroom || !classroom.horario) return;
      classroom.horario.forEach(schedule => {
        if(!schedule) return;
        hourInit = parseInt(schedule.inicio.slice(0,2));
        if(hourInit < 12)
          timeframes.add("matutino");
        else if(hourInit < 18)
          timeframes.add("vespertino");
        else
          timeframes.add("noturno");

        hourEnd = parseInt(schedule.fim.slice(0,2));
        if(hourEnd > 19) 
          timeframes.add("noturno");
        else if(hourEnd > 13)
          timeframes.add("vespertino");
        else
          timeframes.add("matutino");
      });
    });
    lecture.periodos = [...timeframes];
  });

  var lecturesPromise = matruspDB.lectures.bulkPut(lectures).then(() => self.addProgress(0.2)); // Put lectures in DB.

  var units = {};

  // Parse lectures to extract trigrams and units lists
  lectures.forEach(lecture => {
    trigramsFromString(changingSpecialCharacters(lecture.nome)).forEach(trigram => {
      addToTrigramList(trigram, lecture)
    });
    trigramsFromString(lecture.codigo).forEach(trigram => {
      addToTrigramList(trigram, lecture)
    });

    if(!units[lecture.unidade]) units[lecture.unidade] = new Set();
    units[lecture.unidade].add(lecture.departamento);
  });

  var unitsPromise = matruspDB.units.bulkPut(Object.values(units).map(set => [...set]), Object.keys(units));
  
  //Weight trigrams
  for(var trigram in trigrams) {
    if (trigram === 'length') continue;
    var weight = Math.sqrt(Math.log(trigrams.length / trigrams[trigram].length));
    delete trigrams[trigram].length;
    for (var code in trigrams[trigram]) {
      trigrams[trigram][code] = weight * Math.log(1 + trigrams[trigram][code]);
    }
  }
  self.addProgress(0.2);
  delete trigrams.length;
  var trigramsPromise = matruspDB.trigrams.bulkPut(Object.values(trigrams), Object.keys(trigrams)).then(() => self.addProgress(0.2));

  return Promise.all([lecturesPromise,trigramsPromise,unitsPromise]); //Await all indexedDB promises
}
