<template>
  <div class="container mt-5">
    <h3>Listado de personas</h3>

    <table class="table table-striped">
      <thead>
        <tr>
          <th>DNI</th>
          <th>Nombres</th>
          <th>Apellidos</th>
          <th>Fecha Nac.</th>
          <th>Género</th>
          <th>Ciudad</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="person in persons" :key="person.id">
          <td>{{ person.dni }}</td>
          <td v-if="!isEditing(person.id)">{{ person.nombres }}</td>
          <td v-else>
            <input v-model="editData.nombres" class="form-control" />
          </td>
          <td v-if="!isEditing(person.id)">{{ person.apellidos }}</td>
          <td v-else>
            <input v-model="editData.apellidos" class="form-control" />
          </td>
          <td v-if="!isEditing(person.id)">{{ person.fechaNacimiento }}</td>
          <td v-else>
            <input type="date" v-model="editData.fechaNacimiento" class="form-control" />
          </td>
          <td v-if="!isEditing(person.id)">{{ person.genero }}</td>
          <td v-else>
            <select v-model="editData.genero" class="form-select">
              <option value="M">M</option>
              <option value="F">F</option>
              <option value="O">O</option>
            </select>
          </td>
          <td v-if="!isEditing(person.id)">{{ person.ciudad }}</td>
          <td v-else>
            <select v-model="editData.ciudad" class="form-select">
              <option value="Quito">Quito</option>
              <option value="Guayaquil">Guayaquil</option>
              <option value="Cuenca">Cuenca</option>
            </select>
          </td>
          <td>
            <button v-if="!isEditing(person.id)" class="btn btn-warning btn-sm me-2" @click="startEdit(person)">
              Editar
            </button>
            <button v-if="isEditing(person.id)" class="btn btn-success btn-sm me-2" @click="saveEdit(person.id)">
              Guardar
            </button>
            <button v-if="isEditing(person.id)" class="btn btn-secondary btn-sm me-2" @click="cancelEdit">
              Cancelar
            </button>
            <button class="btn btn-danger btn-sm" @click="deletePerson(person.id)">Eliminar</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive, toRaw } from 'vue'
import axios from 'axios'
import { defineExpose } from 'vue'

axios.defaults.baseURL = 'http://localhost:3000/api'

const persons = ref([])
const editingId = ref(null)
const editData = reactive({})

const fetchPersons = async () => {
  try {
    const res = await axios.get('/persons')
    persons.value = res.data
  } catch (err) {
    console.error('Error fetching persons', err)
  }
}

const isEditing = (id) => editingId.value === id

const startEdit = (person) => {
  editingId.value = person.id
  // copia profunda para evitar mutar la lista hasta guardar
  Object.assign(editData, toRaw(person))
}

const cancelEdit = () => {
  editingId.value = null
  for (const k in editData) delete editData[k]
}

const saveEdit = async (id) => {
  try {
    await axios.put(`/persons/${id}`, editData)
    await fetchPersons()
    cancelEdit()
    alert('Registro actualizado')
  } catch (err) {
    console.error(err.response?.data || err)
    const serverErrors = err.response?.data?.errors
    if (serverErrors && serverErrors.length) {
      alert(serverErrors.map(e => e.msg).join('\n'))
    } else {
      alert('Error al actualizar')
    }
  }
}

const deletePerson = async (id) => {
  if (!confirm('¿Seguro que deseas eliminar este registro?')) return
  try {
    await axios.delete(`/persons/${id}`)
    await fetchPersons()
    alert('Registro eliminado')
  } catch (err) {
    console.error(err.response?.data || err)
    alert('Error al eliminar')
  }
}

onMounted(fetchPersons)

// Exponemos fetchPersons para que el padre (App.vue) lo pueda invocar vía ref
defineExpose({ fetchPersons })
</script>
