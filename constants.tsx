
import { Character } from './types';

export const INITIAL_CHARACTERS: Character[] = [
  {
    "id": "1",
    "name": "Алистер Вейн",
    "age": 34,
    "imageUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=800&auto=format&fit=crop",
    "connections": [
      {
        "id": "2",
        "name": "Элара Лунный Свет",
        "role": "Знакомая"
      }
    ],
    "additionalInfo": "Алистер всегда носит с собой старую лютню, подаренную ему в далеком детстве. Поговаривают, что его мелодии способны успокоить даже самого яростного зверя, но сам он предпочитает шумные таверны и сомнительные компании. В его прошлом скрыта тайна, связанная с королевским двором."
  },
  {
    "id": "2",
    "name": "Элара Лунный Свет",
    "age": 21,
    "imageUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop",
    "connections": [
      {
        "id": "1",
        "name": "Алистер Вейн",
        "role": "Наставник по этикету"
      }
    ],
    "additionalInfo": "Тихая и прилежная девушка, чей взгляд всегда устремлен в книги или котел с варевом. Она обладает редким даром чувствовать магические потоки в растениях. Элара мечтает создать зелье, способное исцелить ее родную деревню от вечного тумана."
  },
  {
    "id": "3",
    "name": "Эловен",
    "age": "124 года",
    "imageUrl": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop",
    "connections": [
      {
        "id": "1",
        "name": "Алистер Вейн",
        "role": "Старый друг"
      }
    ],
    "additionalInfo": "Страж вечных лесов, чей взор пронзает тьму на мили вперед. Эловен посвятил свою жизнь защите границ от внешнего мира. Его немногословность компенсируется мастерством владения клинком."
  },
  {
    "id": "1767289360515",
    "name": "Лойд Фронтера",
    "age": "31",
    "imageUrl": "https://media.discordapp.net/attachments/1450200058740871168/1450200651563929751/assets2Ftask_01k3dyn3sbe23s017e274ast2a2F1756036371_img_1.png?ex=69576cda&is=69561b5a&hm=cba409bef4c6a697a3569eff2fbea3b5c7ed16c83ec3b793abc109fb4bee6de7&=&format=webp&quality=lossless&width=640&height=960",
    "additionalInfo": "",
    "connections": [],
    "imageScale": 1,
    "imageX": 55.55,
    "imageY": 3.35,
    "miniImageScale": 2.04,
    "miniImageX": 54.85,
    "miniImageY": -49.78
  }
];
