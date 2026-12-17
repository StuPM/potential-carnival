<template>
  <section id="center" class="pb-16" :class="{ mobile: store.isMobile }">
    <TitleBlock></TitleBlock>
    <DataBlock></DataBlock>
    <Footer></Footer>
  </section>
</template>
<script setup lang="ts">
import Footer from "./Footer.vue";
import DataBlock from "./DataBlock.vue";
import TitleBlock from "./TitleBlock.vue";

import { useMediaStore } from "../store/pinia";
const store = useMediaStore();
</script>
