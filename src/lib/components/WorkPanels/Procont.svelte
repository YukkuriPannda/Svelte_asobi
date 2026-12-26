<div class="procon-panel">
  <h1>01.</h1>
  <div class="divider"></div>
  <img src = 'cards.svg'/>
</div>
<style lang="scss">
  .procon-panel {
    width: 100%;
    height: 200px;
    background: var(--color-ink);
    color: var(--color-paper);
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-evenly;
    padding: 20px;
    border: var(--color-paper) solid 2px;
    border-radius: 10px;
    h1 {
      font-size: 40pt;
      font-family: Futura, 'Futura PT', sans-serif;
      font-weight: bold;
      font-style: italic;
      color: #f05a24;
    }

    .divider {
      width: 1px;
      align-self: stretch;
      border-left: 2px dashed rgba(255, 255, 255, 0.3);
    }

    img {
      height: 100%;

    }
  }
</style>