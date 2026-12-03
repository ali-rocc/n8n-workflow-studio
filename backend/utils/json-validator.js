export function validateAndNormalizeJSON(jsonInput) {
  // Handle string input
  if (typeof jsonInput === 'string') {
    try {
      return {
        valid: true,
        data: JSON.parse(jsonInput)
      };
    } catch (e) {
      // If it's not valid JSON but starts with '{' or '[', it might be a code block
      if ((jsonInput.trim().startsWith('{') || jsonInput.trim().startsWith('[')) && 
          (jsonInput.trim().endsWith('}') || jsonInput.trim().endsWith(']'))) {
        try {
          // Try to clean up and parse
          const cleaned = jsonInput.replace(/\n/g, '\\n')
                                 .replace(/\r/g, '\\r')
                                 .replace(/\t/g, '\\t')
                                 .replace(/(?<!\\)"/g, '\\"') // Escape unescaped quotes
                                 .replace(/\\\\/g, '\\'); // Fix double escapes
          return {
            valid: true,
            data: JSON.parse(cleaned)
          };
        } catch (e2) {
          return {
            valid: false,
            error: 'Invalid JSON structure after cleaning'
          };
        }
      }
      // If not JSON at all, treat as a regular message
      return {
        valid: true,
        data: jsonInput
      };
    }
  }
  
  // Handle object/array input
  if (typeof jsonInput === 'object') {
    try {
      // Test stringification to ensure it's JSON-compatible
      JSON.stringify(jsonInput);
      return {
        valid: true,
        data: jsonInput
      };
    } catch (e) {
      return {
        valid: false,
        error: 'Object cannot be converted to JSON'
      };
    }
  }
  
  return {
    valid: false,
    error: 'Invalid input type'
  };
}