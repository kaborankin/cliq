"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button"; // Fixed casing to match existing import

export const Counter = () => {
	const [count, setCount] = useState(0);

	return (
		<Button variant="default" onClick={() => setCount(count + 1)}>
			Count is {count}
		</Button>
	);
};