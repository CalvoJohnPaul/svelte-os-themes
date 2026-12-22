<script lang="ts">
import {ThemeProvider} from '../lib/index.js';

let {children} = $props();
</script>

<ThemeProvider system>{@render children()}</ThemeProvider>
