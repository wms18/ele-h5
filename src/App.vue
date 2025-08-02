<script setup lang="ts">
// 这里可以添加全局的应用逻辑
</script>

<template>
  <div id="app">
    <router-view />
  </div>
</template>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  min-height: 100vh;
  background: #f8fafc;
}

body {
  margin: 0;
  font-family: inherit;
}

/* 链接样式 */
a {
  color: #42b883;
  text-decoration: none;
  transition: color 0.3s ease;
}

a:hover {
  color: #369870;
}

/* 按钮基础样式 */
button {
  font-family: inherit;
  cursor: pointer;
  transition: all 0.3s ease;
}

/* 输入框基础样式 */
input, textarea {
  font-family: inherit;
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
