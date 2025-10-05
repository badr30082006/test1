 // File validation (for forms that might appear later)
  function validateFileCount(input) {
    if (input.files.length > 5) {
      alert("You can only upload a maximum of 5 images");
      input.value = "";
    }
  }