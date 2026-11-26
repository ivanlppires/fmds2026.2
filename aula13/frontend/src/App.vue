<template>
  <v-container>
    <div v-if="token">
      <v-toolbar class="mb-4 pl-4" flat>
        <v-btn variant="tonal" @click="getClientes">Obter Clientes</v-btn>
      </v-toolbar>
      <v-row>
        <v-col v-for="client in clientes" :key="client.id" cols="12" sm="6" md="4">
          <v-card>
            <v-card-title>{{ client.nome }}</v-card-title>
            <v-card-subtitle>{{ client.id }}</v-card-subtitle>
            <v-card-text>{{ client.email }}</v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </div>
    <div v-else>
      <v-card class="mx-auto pa-12 pb-8" elevation="3" max-width="448" rounded="lg">
        <div class="text-body-large text-medium-emphasis">Usuário</div>

        <v-text-field v-model="user" density="compact" placeholder="Usuário" prepend-inner-icon="mdi-email-outline"
          variant="outlined"></v-text-field>

        <div class="text-body-large text-medium-emphasis d-flex align-center justify-space-between">
          Senha
        </div>

        <v-text-field v-model="pass" :append-inner-icon="visible ? 'mdi-eye-off' : 'mdi-eye'"
          :type="visible ? 'text' : 'password'" density="compact" placeholder="Senha"
          prepend-inner-icon="mdi-lock-outline" variant="outlined"
          @click:append-inner="visible = !visible"></v-text-field>

        <v-btn @click="autenticar" class="mb-8" color="blue" size="large" variant="tonal" block>
          Entrar
        </v-btn>
      </v-card>
    </div>
  </v-container>
</template>
<script setup>
import { ref } from 'vue'
const token = ref(null);
const user = ref(null);
const pass = ref(null);
const visible = ref(false)
const clientes = ref([]);

const autenticar = async () => {
  const result = await fetch('http://localhost:3001/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ user: user.value, pass: pass.value })
  });
  const data = await result.json();
  if (data.token) {
    token.value = data.token;
  } else {
    alert('Usuário ou senha inválidos');
  }
}

const getClientes = async () => {
  const result = await fetch('http://localhost:3001/clientes', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token.value}`
    }
  });
  if (result.status == 403) {
    alert('Token inválido ou expirado. Faça login novamente.');
    token.value = null; // Limpa o token em caso de erro
  }
  const data = await result.json();
  clientes.value = data;
}

</script>