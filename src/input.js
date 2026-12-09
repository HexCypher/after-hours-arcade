// Native click activation covers pointer, touch, and keyboard. Controller
// adapters can dispatch the same action objects without changing consumers.
export function connectInput(root, dispatch) {
  root.addEventListener('click', event => {
    const control = event.target.closest('[data-action]');
    if (!control || event.defaultPrevented) return;
    dispatch({ type: control.dataset.action, id: control.dataset.id });
  });
}
