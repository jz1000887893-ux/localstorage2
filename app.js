// App simple usando localStorage
(function(){
  const LS_USERS = 'ls_users_v1'
  const LS_SESSION = 'ls_session_v1'

  // helpers
  const $ = (sel, ctx=document)=> ctx.querySelector(sel)
  const $$ = (sel, ctx=document)=> Array.from(ctx.querySelectorAll(sel))
  const uid = ()=> Date.now().toString(36) + Math.random().toString(36).slice(2,8)

  // DOM
  const loginForm = $('#login-form')
  const regForm = $('#register-form')
  const toRegBtn = $('#to-register')
  const toLoginBtn = $('#to-login')
  const authSection = $('#auth-section')
  const appSection = $('#app-section')
  const welcome = $('#welcome')
  const logoutBtn = $('#logout')

  // CRUD elements
  const usersTableBody = $('#users-table tbody')
  const showNew = $('#show-new')
  const formArea = $('#form-area')
  const crudForm = $('#crud-form')
  const formTitle = $('#form-title')
  const cancelCrud = $('#cancel-crud')
  const searchInput = $('#search')

  // registration inputs (auth)
  const regName = $('#reg-name')
  const regEmail = $('#reg-email')
  const regPassword = $('#reg-password')
  const regPassword2 = $('#reg-password2')

  // login inputs
  const loginEmail = $('#login-email')
  const loginPassword = $('#login-password')

  // crud inputs
  const crudId = $('#crud-id')
  const crudName = $('#crud-name')
  const crudEmail = $('#crud-email')
  const crudPassword = $('#crud-password')

  // storage helpers
  function readUsers(){
    try{ return JSON.parse(localStorage.getItem(LS_USERS) || '[]') }catch{ return [] }
  }
  function writeUsers(u){ localStorage.setItem(LS_USERS, JSON.stringify(u)) }
  function getSession(){ return localStorage.getItem(LS_SESSION) }
  function setSession(id){ if(id) localStorage.setItem(LS_SESSION,id); else localStorage.removeItem(LS_SESSION) }

  // Validation helpers
  function setError(el, msg){ const s = el.nextElementSibling; if(s) s.textContent = msg }
  function clearErrors(form){ $$(form+' .error', document).forEach(e=> e.textContent='') }

  // Auth flows
  toRegBtn.onclick = ()=>{ $('#login-card').hidden = true; $('#register-card').hidden = false }
  toLoginBtn.onclick = ()=>{ $('#login-card').hidden = false; $('#register-card').hidden = true }

  loginForm.addEventListener('submit', e=>{
    e.preventDefault()
    const email = loginEmail.value.trim().toLowerCase()
    const pass = loginPassword.value
    let ok = true
    setError(loginEmail,'')
    setError(loginPassword,'')
    if(!email) { setError(loginEmail,'Ingrese correo'); ok=false }
    if(!pass) { setError(loginPassword,'Ingrese contraseña'); ok=false }
    if(!ok) return
    const user = readUsers().find(u=>u.email===email && u.password===pass)
    if(!user){ setError(loginPassword,'Credenciales incorrectas'); return }
    setSession(user.id)
    showApp()
  })

  // Live validation for register
  regEmail.addEventListener('input', ()=>{
    const val = regEmail.value.trim().toLowerCase()
    const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val)
    setError(regEmail, ok ? '' : 'Correo inválido')
  })
  regName.addEventListener('input', ()=> setError(regName, regName.value.trim() ? '' : 'Nombre requerido'))
  regPassword.addEventListener('input', ()=> setError(regPassword, regPassword.value.length>=6 ? '' : '6+ caracteres'))
  regPassword2.addEventListener('input', ()=> setError(regPassword2, regPassword2.value===regPassword.value ? '' : 'No coincide'))

  regForm.addEventListener('submit', e=>{
    e.preventDefault()
    const name = regName.value.trim()
    const email = regEmail.value.trim().toLowerCase()
    const p1 = regPassword.value
    const p2 = regPassword2.value
    let ok = true
    setError(regName,''); setError(regEmail,''); setError(regPassword,''); setError(regPassword2,'')
    if(!name){ setError(regName,'Nombre requerido'); ok=false }
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ setError(regEmail,'Correo inválido'); ok=false }
    if(p1.length < 6){ setError(regPassword,'6+ caracteres'); ok=false }
    if(p1 !== p2){ setError(regPassword2,'No coincide'); ok=false }
    if(!ok) return
    const users = readUsers()
    if(users.find(u=>u.email===email)){ setError(regEmail,'Correo ya registrado'); return }
    const newUser = { id: uid(), name, email, password: p1 }
    users.push(newUser); writeUsers(users)
    alert('Registrado correctamente. Ahora puedes iniciar sesión.')
    regForm.reset(); toLoginBtn.click()
  })

  // App UI
  function showApp(){
    const sid = getSession();
    if(!sid) return showAuth()
    const user = readUsers().find(u=>u.id===sid)
    if(!user) { setSession(null); return showAuth() }
    welcome.textContent = `Bienvenido, ${user.name}`
    authSection.hidden = true
    appSection.hidden = false
    renderTable()
  }
  function showAuth(){ authSection.hidden = false; appSection.hidden = true }

  logoutBtn.addEventListener('click', ()=>{
    if(confirm('¿Deseas salir de la sesión?')){ setSession(null); showAuth(); }
  })

  // CRUD: list, add, edit, delete
  function renderTable(filter=''){
    const users = readUsers()
    const rows = users.filter(u=> (u.name+u.email).toLowerCase().includes(filter.toLowerCase()))
    usersTableBody.innerHTML = ''
    if(rows.length===0){ usersTableBody.innerHTML = '<tr><td colspan="3" style="color:#64748b">No hay registros</td></tr>'; return }
    rows.forEach(u=>{
      const tr = document.createElement('tr')
      tr.innerHTML = `<td>${escapeHtml(u.name)}</td><td>${escapeHtml(u.email)}</td><td></td>`
      const actions = tr.querySelector('td:last-child')
      const edit = document.createElement('button'); edit.textContent='Editar'; edit.className='action-btn';
      edit.onclick = ()=> openEdit(u.id)
      const del = document.createElement('button'); del.textContent='Eliminar'; del.className='action-btn'
      del.onclick = ()=> deleteUser(u.id)
      actions.appendChild(edit); actions.appendChild(del)
      usersTableBody.appendChild(tr)
    })
  }

  function openEdit(id){
    const u = readUsers().find(x=>x.id===id); if(!u) return
    formTitle.textContent = 'Editar registro'
    crudId.value = u.id; crudName.value = u.name; crudEmail.value = u.email; crudPassword.value = u.password
    formArea.hidden = false
  }

  function deleteUser(id){
    if(!confirm('¿Eliminar este registro?')) return
    const users = readUsers().filter(u=>u.id!==id)
    writeUsers(users)
    renderTable(searchInput.value)
  }

  showNew.addEventListener('click', ()=>{
    formTitle.textContent = 'Nuevo registro'
    crudId.value=''; crudForm.reset(); formArea.hidden = false
  })
  cancelCrud.addEventListener('click', ()=>{ formArea.hidden = true; crudForm.reset() })

  crudForm.addEventListener('submit', e=>{
    e.preventDefault()
    const id = crudId.value
    const name = crudName.value.trim(); const email = crudEmail.value.trim().toLowerCase(); const pass = crudPassword.value
    setError(crudName,''); setError(crudEmail,''); setError(crudPassword,'')
    let ok = true
    if(!name){ setError(crudName,'Nombre requerido'); ok=false }
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ setError(crudEmail,'Correo inválido'); ok=false }
    if(pass.length < 6){ setError(crudPassword,'6+ caracteres'); ok=false }
    if(!ok) return
    const users = readUsers()
    if(id){ // edit
      const idx = users.findIndex(u=>u.id===id); if(idx===-1) return
      // prevent duplicate email
      if(users.some((u,i)=>i!==idx && u.email===email)){ setError(crudEmail,'Correo ya en uso'); return }
      users[idx] = { id, name, email, password: pass }
      writeUsers(users)
      formArea.hidden = true
      renderTable(searchInput.value)
    } else {
      if(users.some(u=>u.email===email)){ setError(crudEmail,'Correo ya en uso'); return }
      users.push({ id: uid(), name, email, password: pass })
      writeUsers(users)
      formArea.hidden = true
      renderTable(searchInput.value)
    }
    crudForm.reset()
  })

  searchInput.addEventListener('input', ()=> renderTable(searchInput.value))

  // small util
  function escapeHtml(s){ return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;') }

  // inicialización: si no hay datos, crear un usuario demo (opcional)
  if(readUsers().length===0){
    writeUsers([{id:uid(), name:'Usuario Demo', email:'demo@local', password:'demo123'}])
  }

  // al cargar, si hay sesión, mostrar app
  document.addEventListener('DOMContentLoaded', ()=> showApp())

})();
