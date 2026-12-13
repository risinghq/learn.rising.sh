if [ -f answer.txt ]; then
	printf 'ok 1 - answer.txt exists\n1..1\n'
else
	printf 'not ok 1 - create answer.txt\n1..1\n'
	exit 1
fi
