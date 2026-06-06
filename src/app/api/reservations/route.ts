import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GETリクエスト（データをちょうだい、というお願い）を受け取る関数
export async function GET() {
  try {
    // Prismaを使ってデータベースからすべての予約を取得
    const reservations = await prisma.reservation.findMany({
      orderBy: [
        { date: 'asc' },
        { time: 'asc' }
      ]
    });

    // 症状(symptoms)はカンマ区切りの文字列で保存されているので、配列に戻してあげる
    const formattedReservations = reservations.map(res => ({
      ...res,
      symptoms: res.symptoms ? res.symptoms.split(',') : []
    }));

    return NextResponse.json(formattedReservations);
    
  } catch (error) {
    console.error('予約データの読み込み中にエラーが発生しました:', error);
    return NextResponse.json({ error: 'データの取得に失敗しました' }, { status: 500 });
  }
}

// POST関数
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // symptomsが配列の場合はカンマ区切りの文字列に変換して保存する
    const symptomsString = Array.isArray(body.symptoms) 
      ? body.symptoms.join(',') 
      : body.symptoms || '';

    // Prismaを使ってデータベースに新しい予約を保存
    const newReservation = await prisma.reservation.create({
      data: {
        date: body.date,
        time: body.time,
        symptoms: symptomsString,
        name: body.name,
        kana: body.kana,
        phone: body.phone,
      }
    });

    // フロントエンドに返すときは配列に戻す
    const formattedReservation = {
      ...newReservation,
      symptoms: newReservation.symptoms ? newReservation.symptoms.split(',') : []
    };

    return NextResponse.json({ success: true, reservation: formattedReservation });
    
  } catch (error) {
    console.error('予約の保存中にエラーが発生しました:', error);
    return NextResponse.json({ success: false, error: '保存に失敗しました' }, { status: 500 });
  }
}

// DELETEリクエスト（データを消して、というお願い）を受け取る関数
export async function DELETE(request: Request) {
  try {
    // フロントエンドから送られてきた削除したいIDを受け取る
    const { id } = await request.json();
    
    // Prismaを使ってデータベースから指定されたIDの予約を削除
    await prisma.reservation.delete({
      where: {
        id: id
      }
    });

    // 成功したことをフロントエンドに伝える
    return NextResponse.json({ success: true });
    
  } catch (error) {
    console.error('予約の削除中にエラーが発生しました:', error);
    return NextResponse.json({ success: false, error: '削除に失敗しました' }, { status: 500 });
  }
}
