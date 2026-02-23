package base62

import (
	"strings"
)

const base = 62
const characterSet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

// Encode converts a base-10 integer into a base-62 string
func Encode(num int64) string {
	if num == 0 {
		return string(characterSet[0])
	}
	
	bytes := make([]byte, 0)
	for num > 0 {
		rem := num % base
		bytes = append(bytes, characterSet[rem])
		num = num / base
	}

	// Reverse the bytes
	for i, j := 0, len(bytes)-1; i < j; i, j = i+1, j-1 {
		bytes[i], bytes[j] = bytes[j], bytes[i]
	}

	return string(bytes)
}

// Decode converts a base-62 string into a base-10 integer
// Note: This is an optional feature for a URL shortener as the hash is normally looked up directly,
// but it is sometimes useful to derive the Snowflake ID natively without a DB hit.
func Decode(encoded string) int64 {
	var num int64
	for _, char := range encoded {
		num = num*base + int64(strings.IndexRune(characterSet, char))
	}
	return num
}
