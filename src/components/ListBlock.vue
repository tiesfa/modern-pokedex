<template>
  <div ref="listContainer" class="text-white text-xs md:text-base bg-dark p-2 md:p-4 leading-loose h-36 md:h-[38rem] overflow-y-auto">
    <ul v-if="pokemonList.results">
      <li v-for="pokemon in pokemonList.results" :key="extractId(pokemon.url)">
        <button 
          @click="setPokemon(extractId(pokemon.url))"
          :data-pokemon-id="extractId(pokemon.url)"
          class="w-full text-left hover:text-accent-pastel transition-colors"
          :class="{ 'text-accent-candyRed font-bold': Number(selectedId) === Number(extractId(pokemon.url)) }"
        >
          #{{ extractId(pokemon.url).padStart(3, '0') }} - {{ pokemon.name.toUpperCase() }}
        </button>
      </li>
    </ul>
    <p v-else>Loading Pokedex...</p>
  </div>
</template>

<script setup>
import { nextTick, ref, watch } from 'vue';

const props = defineProps({
  genSettings: {
    type: Object,
    default: () => ({ offset: 0, limit: 151 })
  },
  selectedId: {
    type: [String, Number],
    default: 1
  }
});
const emit = defineEmits(['pokemon-selected']);

const pokemonList = ref([]);
const listContainer = ref(null);

const extractId = (url) => url.split('/')[6];

const fetchList = async () => {
  const { offset, limit } = props.genSettings;
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`);
    const data = await response.json();
    pokemonList.value = data;
    if (data.results.length > 0) {
      const firstId = extractId(data.results[0].url);
      setPokemon(firstId);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};

watch(() => props.genSettings, fetchList, { deep: true, immediate: true });
watch(() => props.selectedId, async () => {
  await nextTick();
  const selectedPokemon = listContainer.value?.querySelector(
    `[data-pokemon-id="${Number(props.selectedId)}"]`,
  );
  selectedPokemon?.scrollIntoView?.({ block: 'nearest' });
}, { flush: 'post', immediate: true });

function setPokemon(id) {
  emit('pokemon-selected', Number(id));
}
</script>