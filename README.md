# にほんごドクター.com

海外で日本語が通じる病院やクリニックを探せるサイトです。このリポジトリで公開サイトのコードと医療機関データを管理しています。

[公開サイトを開く](https://nihongo-doctor.com/)

## 試せる機能

- [近くの病院を探す](https://nihongo-doctor.com/nearby) — 都市名や現在地から日本語対応の医療機関を探せます。
- [症状から探す](https://nihongo-doctor.com/symptom) — 発熱や歯痛などの症状ごとに、都市別の受診先を見られます。
- [国別の緊急番号](https://nihongo-doctor.com/emergency)と[病院で使うフレーズ](https://nihongo-doctor.com/phrases) — 渡航前や受診前に確認できます。

施設によって日本語で診察できる時間や通訳の利用条件が異なります。受診前に医療機関へ直接確認してください。

<img src="docs/homepage.webp" alt="にほんごドクター.comのトップページ。病院検索と緊急時のガイドを表示" width="600">

## 設計と検証の事例

医療機関の営業時間が分かっても、日本語で受診できる時間や救急窓口の受付時間まで同じとは限りません。施設データと詳細画面で、一般外来・救急・日本語窓口の時間を分けました。都市名検索では、その街の施設と近隣都市の施設を分けて表示しています。

確認では、通常の営業時間しか分からない施設、窓口別の時間が分かる施設、検索した都市に掲載施設がない場合を追えるようにしました。実装差分では [施設情報と都市検索の変更](https://github.com/ryota-komatsu-dev/nihongo-doctor-official/commit/a7ae5a1) を、公開画面では [近くの病院を探す](https://nihongo-doctor.com/nearby) を確認できます。

## ローカルで動かす

Next.js 16、React 19、TypeScriptで実装しています。Node.js 20.9以降とnpmが必要です。

```sh
npm ci
npm run dev
```

[http://localhost:3000](http://localhost:3000) を開きます。問い合わせフォームからのメール送信も試す場合は、[.env.example](.env.example) をもとに `.env.local` を作り、Zoho SMTPの接続情報を設定します。

## コードとデータ

- [src/app/](src/app/) — トップ、検索、地域・医療機関ごとのページ。
- [src/data/clinics.json](src/data/clinics.json) — 施設名、所在地、日本語対応などの掲載データ。
- [scripts/](scripts/) — 連絡先や診療時間の更新を補助するスクリプト。
