self.onmessage = function(event) {
    const inputString = event.data;
    const permutations = generateUniquePermutations(inputString);
    self.postMessage(permutations);
};

function generateUniquePermutations(str) {
    const result = [];
    const charMap = {};

    // Create a frequency map of characters
    for (const char of str) {
        charMap[char] = (charMap[char] || 0) + 1;
    }

    const chars = Object.keys(charMap);
    const counts = Object.values(charMap);

    function backtrack(currentPermutation) {
        if (currentPermutation.length === str.length) {
            result.push(currentPermutation);
            return;
        }

        for (let i = 0; i < chars.length; i++) {
            if (counts[i] > 0) {
                counts[i]--;
                backtrack(currentPermutation + chars[i]);
                counts[i]++; // backtrack
            }
        }
    }

    backtrack('');
    return result;
}