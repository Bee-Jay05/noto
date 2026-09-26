import React from 'react'

type Props = {
	params: { id: string }
}

export default async function NotePage({ params }: Props) {

	const param = await params
	return (
		<div className="p-4">
			<h1 className="text-lg font-medium">Note {param.id}</h1>
		</div>
	)
}
