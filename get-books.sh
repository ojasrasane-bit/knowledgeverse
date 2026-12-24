#!/bin/sh
# Downloads public-domain books from Project Gutenberg into public/books
cd "$(dirname "$0")/public/books" || exit 1
for id in 1342 84 3300 1228 2707; do
  if curl -fsSL "https://www.gutenberg.org/cache/epub/$id/pg$id.txt" -o "$id.txt"; then echo "Got $id"; else echo "Failed $id"; rm -f "$id.txt"; fi
done
