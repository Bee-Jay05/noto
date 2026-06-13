import React from 'react'

type Props = {
	params: { id: string }
}

export default function NotePage({ params }: Props) {
	return (
		<div className="p-4">
			<h1 className="text-lg font-medium">Note {params.id}</h1>
		</div>
	)
}
