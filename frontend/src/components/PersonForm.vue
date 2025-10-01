<template>
  <div class="container mt-4">
    <h3>Registro de persona</h3>
    <Form @submit="onSubmit" :validation-schema="schema">
      <div class="mb-3">
        <label class="form-label">DNI</label>
        <Field name="dni" class="form-control" />
        <ErrorMessage name="dni" class="text-danger" />
      </div>

      <div class="mb-3">
        <label class="form-label">Nombres</label>
        <Field name="nombres" class="form-control" />
        <ErrorMessage name="nombres" class="text-danger" />
      </div>

      <div class="mb-3">
        <label class="form-label">Apellidos</label>
        <Field name="apellidos" class="form-control" />
        <ErrorMessage name="apellidos" class="text-danger" />
      </div>

      <div class="mb-3">
        <label class="form-label">Fecha de nacimiento</label>
        <Field name="fechaNacimiento" type="date" class="form-control" />
        <ErrorMessage name="fechaNacimiento" class="text-danger" />
      </div>

      <div class="mb-3">
        <label class="form-label">Género</label><br />
        <Field name="genero" type="radio" value="M" /> Masculino
        <Field name="genero" type="radio" value="F" /> Femenino
        <Field name="genero" type="radio" value="O" /> Otro
        <ErrorMessage name="genero" class="text-danger" />
      </div>

      <div class="mb-3">
        <label class="form-label">Ciudad</label>
        <Field as="select" name="ciudad" class="form-select">
          <option value="">-- selecciona --</option>
          <option value="Quito">Quito</option>
          <option value="Guayaquil">Guayaquil</option>
          <option value="Cuenca">Cuenca</option>
        </Field>
        <ErrorMessage name="ciudad" class="text-danger" />
      </div>

      <button type="submit" class="btn btn-primary">Guardar</button>
    </Form>
  </div>
</template>

<script setup>
import axios from 'axios'
import { Form, Field, ErrorMessage, useForm } from 'vee-validate'
import * as yup from 'yup'
import { defineEmits } from 'vue'

axios.defaults.baseURL = 'http://localhost:3000/api'

// definimos el evento 'saved'
const emit = defineEmits(['saved'])
// acceder a helpers del form para resetear
const { resetForm } = useForm()

const schema = yup.object({
  dni: yup.string()
    .required('DNI requerido')
    .matches(/^\d+$/, 'Solo dígitos')
    .min(6, 'Mínimo 6 dígitos')
    .max(12, 'Máximo 12 dígitos')
    .test('unique-dni', 'DNI ya registrado', async (value) => {
      if (!value) return true
      try {
        const res = await axios.get(`/persons/check-dni?dni=${value}`)
        return !res.data.exists
      } catch (err) {
        return true
      }
    }),
  nombres: yup.string().required('Nombres requeridos'),
  apellidos: yup.string().required('Apellidos requeridos'),
  fechaNacimiento: yup.date().required('Fecha requerida').max(new Date(), 'Fecha inválida'),
  genero: yup.string().required('Género requerido').oneOf(['M','F','O']),
  ciudad: yup.string().required('Ciudad requerida')
})

const onSubmit = async (values) => {
  try {
    await axios.post('/persons', values)
    // emitir al padre para que refresque el listado
    emit('saved')
    // resetear el formulario a valores por defecto
    resetForm()
    // notificar
    alert('Registro guardado')
  } catch (err) {
    console.error(err.response?.data || err)
    // mostrar mensaje amigable si viene del servidor
    const serverErrors = err.response?.data?.errors
    if (serverErrors && serverErrors.length) {
      alert(serverErrors.map(e => e.msg).join('\n'))
    } else {
      alert('Error al guardar')
    }
  }
}
</script>