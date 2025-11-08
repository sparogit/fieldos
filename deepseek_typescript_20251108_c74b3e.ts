// src/app/api/photos/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { unlink } from 'fs/promises'
import { join } from 'path'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const photo = await prisma.jobPhoto.findUnique({
      where: { id: params.id },
    })

    if (!photo) {
      return NextResponse.json({ error: 'Photo not found' }, { status: 404 })
    }

    // Delete file from filesystem
    const filePath = join(process.cwd(), 'public', photo.path)
    try {
      await unlink(filePath)
    } catch (error) {
      console.error('Error deleting file:', error)
    }

    // Delete from database
    await prisma.jobPhoto.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Error deleting photo' }, { status: 500 })
  }
}