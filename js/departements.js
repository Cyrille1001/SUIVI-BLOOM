let DEPS = [], MEM = [];
boot('departements', 'Départements', async () => { $('#add').onclick = () => edit(); await load(); });
async function load() {
  [DEPS, MEM] = await Promise.all([
    fetchAll(() => sb.from('departements').select('*').order('nom')),
    fetchAll(() => sb.from('membres').select('id,matricule,nom_prenoms,telephone,departement_id').eq('archive', false).order('nom_prenoms').order('id'))]);
  $('#list').innerHTML = table(['Département', 'Responsable', 'Membres', 'Actions'], DEPS.map(d => [`<b>${esc(d.nom)}</b>`, esc(d.responsable || '—'), MEM.filter(m => m.departement_id === d.id).length,
    `<button class="btn sm ghost" onclick="ajouter('${d.id}')">Ajouter</button><button class="btn sm ghost" onclick="voir('${d.id}')">Voir les membres</button><button class="btn sm ghost" onclick="edit('${d.id}')">Modifier</button>` + (isResp() ? `<button class="btn sm red" onclick="del('${d.id}')">Supprimer</button>` : '')]), 'Aucun département. Créez le premier.');
}
function ajouter(id) {
  const d = DEPS.find(x => x.id === id), dn = Object.fromEntries(DEPS.map(x => [x.id, x.nom])), dispo = MEM.filter(m => m.departement_id !== id), chosen = new Set();
  const b = openModal(`Ajouter des membres – ${d.nom}`, `<label class="f"><span>Rechercher un membre</span><input id="aq" placeholder="Nom ou matricule"></label>
    <div id="al" style="max-height:340px;overflow:auto;margin:8px 0"></div>
    <div class="foot"><span id="an" style="color:var(--mut)"></span><button class="btn" id="ok">Ajouter la sélection</button></div>`);
  const count = () => { $('#an', b).textContent = chosen.size ? `${chosen.size} sélectionné(s)` : ''; };
  const draw = () => {
    const q = $('#aq', b).value.trim().toLowerCase();
    const L = dispo.filter(m => !q || `${m.nom_prenoms} ${m.matricule || ''}`.toLowerCase().includes(q)).slice(0, 200);
    $('#al', b).innerHTML = L.length ? L.map(m => `<label class="f chk"><input type="checkbox" value="${m.id}" ${chosen.has(m.id) ? 'checked' : ''}> ${esc(m.nom_prenoms)}${m.departement_id ? ` <small style="color:var(--mut)">(actuellement : ${esc(dn[m.departement_id] || '')})</small>` : ''}</label>`).join('') : '<p class="empty">Aucun membre trouvé.</p>';
    count();
  };
  $('#aq', b).oninput = draw;
  $('#al', b).onchange = e => { e.target.checked ? chosen.add(e.target.value) : chosen.delete(e.target.value); count(); };
  draw();
  $('#ok', b).onclick = () => run(async () => {
    if (!chosen.size) return toast('Sélectionnez au moins un membre.', 'bad');
    const ids = [...chosen];
    for (let i = 0; i < ids.length; i += 100) { const { error } = await sb.from('membres').update({ departement_id: id }).in('id', ids.slice(i, i + 100)); if (error) throw error; }
    closeModal(); toast(`${ids.length} membre(s) ajouté(s) au département.`); await load(); });
}
function voir(id) {
  const d = DEPS.find(x => x.id === id), L = MEM.filter(m => m.departement_id === id);
  openModal(`${d.nom} (${L.length})`, table(['Membre', 'Téléphone'], L.map(m => [lienMembre(m), esc(m.telephone || '—')]), 'Aucun membre dans ce département.'));
}
function edit(id) {
  const d = id ? DEPS.find(x => x.id === id) : {};
  const b = openModal(id ? 'Modifier le département' : 'Nouveau département', `<label class="f"><span>Nom du département *</span><input name="nom"></label><label class="f"><span>Responsable</span><input name="responsable"></label>
    <div class="foot"><span></span><button class="btn" id="ok">Enregistrer</button></div>`);
  fillForm(b, d);
  $('#ok', b).onclick = () => run(async () => { const f = formData(b); if (!f.nom) return toast('Le nom est obligatoire.', 'bad');
    const { error } = id ? await sb.from('departements').update(f).eq('id', id) : await sb.from('departements').insert(f);
    if (error) throw new Error(error.code === '23505' ? 'Ce département existe déjà.' : error.message);
    closeModal(); toast('Département enregistré.'); await load(); });
}
async function del(id) { if (!confirm('Supprimer ce département ? Les membres concernés resteront enregistrés, sans département.')) return;
  await run(async () => { const { error } = await sb.from('departements').delete().eq('id', id); if (error) throw error; toast('Département supprimé.'); await load(); }); }
