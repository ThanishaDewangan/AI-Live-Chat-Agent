<script>
  import ChatWidget from './lib/components/ChatWidget.svelte';
</script>

<main>
  <ChatWidget />
</main>

<style>
  :global(body) {
    margin: 0;
    padding: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
      Ubuntu, Cantarell, sans-serif;
  }

  main {
    height: 100vh;
    margin: 0;
    padding: 0;
  }
</style>

