<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="grand-mikado-page">
    <header class="exhibition-header">
      <h1 class="exhibition-title">{{ pageTitle }}</h1>
      <p class="exhibition-info">
        {{ t('grandMikado.exhibitionInfo') }}
        <strong>{{ t('grandMikado.exhibitionDates') }}</strong>
      </p>

      <div v-if="status === 'upcoming'" class="exhibition-countdown" role="timer">
        <p class="countdown-label">{{ t('grandMikado.countdown.label') }}</p>
        <ul class="countdown-units">
          <li v-for="unit in units" :key="unit.key" class="countdown-unit">
            <span class="countdown-value">{{ unit.value }}</span>
            <span class="countdown-name">{{ t(`grandMikado.countdown.${unit.key}`) }}</span>
          </li>
        </ul>
      </div>
      <p v-else class="countdown-label">{{ t(`grandMikado.countdown.${status}`) }}</p>
    </header>

    <section class="exhibition-banners">
      <img
        v-for="banner in banners"
        :key="banner.src"
        :src="banner.src"
        :alt="t(banner.altKey)"
        class="exhibition-poster"
        width="2000"
        height="1412"
      />
    </section>

    <section class="exhibition-posters">
      <img
        v-for="poster in posters"
        :key="poster.src"
        :src="poster.src"
        :alt="t(poster.altKey)"
        class="exhibition-poster"
        width="1051"
        height="1642"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useI18n } from 'vue-i18n';

  import { useExhibitionCountdown } from '~/composables/useExhibitionCountdown';
  import { useImageProxy } from '~/composables/useImageProxy';

  definePageMeta({ layout: 'default' });

  const { t } = useI18n();
  const proxify = useImageProxy();
  const { status, units } = useExhibitionCountdown();

  const banners = [
    { src: '/images/expo/affiche-oeuvre-cassee-verte.jpg', altKey: 'grandMikado.bannerGreenAlt' },
    { src: '/images/expo/affiche-mikado-rouge.jpg', altKey: 'grandMikado.bannerRedAlt' },
  ];

  const posters = [
    { src: proxify('autres/affiche-mikado-recto.webp'), altKey: 'grandMikado.posterFrontAlt' },
    { src: proxify('autres/affiche-mikado-verso.webp'), altKey: 'grandMikado.posterBackAlt' },
  ];

  const pageTitle = computed(() => t('grandMikado.pageTitle'));

  useHead({
    title: pageTitle,
  });
</script>

<style lang="scss" src="~/assets/css/pages/le-grand-mikado-de-la-pensee-humaine.scss"></style>
