// The picture, light, cast and closing lines for each ending. Cast entries are
// [who, mood, placement]. The conditions follow outcome() in engine.js.
const home='The new home',train='On the last train'
const list={
  lost:{view:'train',light:'cold',place:train,cast:[['Sophia','quiet','ghost'],['You','hurt','you']],
    text:'On the last night I hear three taps against the glass. She stands where she always did. “You came back.”'},
  darkLeave:{view:'platform',light:'cold',place:'Kirisame station',cast:[['You','hurt','you']],
    text:'The doors close. She finds a seat facing the direction of travel. I stay on the platform until even the red lights are gone.'},
  darkStay:{view:'home',light:'cold',place:home,cast:[['Sophia','doubtful',''],['You','worried','you']],
    text:'Two rooms, and both keys are on her ring. At night I hear her check the lock. I stay on my side of the door until she knocks.'},
  trio:{view:'home',light:'lamp',place:home,cast:[['Niama','warm',''],['You','warm','you'],['Sophia','smile','']],
    text:'Niama turns the key. Sophia carries the cat inside. On the hook by the door, three raincoats drip into the same little pool.'},
  niamaTrain:{view:'train',light:'',place:train,cast:[['Sophia','teasing','far'],['Niama','shy',''],['You','warm','you']],
    text:'Niama slips her hand into mine. Sophia waves at us from across the aisle, a crate of records balanced on her knees.'},
  niamaHome:{view:'home',light:'lamp',place:home,cast:[['Sophia','proud','far'],['Niama','warm',''],['You','warm','you']],
    text:'Niama puts two bowls on our new table. There’s a knock at the door. Sophia has brought the first record for our collection.'},
  kissTrain:{view:'train',light:'dawn',place:train,cast:[['Sophia','smile','close'],['You','shy','you close']],
    text:'She recites the stations from memory, every one, in order. Then she kisses me before I can check the map.'},
  kissHome:{view:'home',light:'dawn',place:home,cast:[['Sophia','smile','close'],['You','shy','you close']],
    text:'In the morning she tells me our own stories and gets every detail right. The rain. The latch, turned twice. “I was there,” she says, and kisses me.'},
  togetherTrain:{view:'train',light:'lamp',place:train,cast:[['Sophia','relieved','close'],['You','warm','you close']],
    text:'She rests her head on my shoulder before the second tunnel. I count the lit windows for both of us. At the last one she squeezes my hand.'},
  togetherHome:{view:'home',light:'lamp',place:home,cast:[['Sophia','shy','close'],['You','warm','you close']],
    text:'The first night in the new home, Sophia taps three times on the kitchen window. This time I’m already on the other side.'},
  friendsTrain:{view:'train',light:'',place:train,cast:[['Sophia','teasing',''],['You','quiet','you']],
    text:'The train curves past the empty lots. She points at a window in our reflection. “That one was yours.”'},
  friendsHome:{view:'home',light:'',place:home,cast:[['Sophia','warm',''],['You','warm','you']],
    text:'Sophia takes the flat downstairs. Every evening the same record comes up through the floor. When it skips, I stamp twice. She stamps back.'}
}
export function endingFor(s,place){
  if(list[s.cure])return list[s.cure]
  if(s.flags.trio)return list.trio
  const pair=s.flags.niamaLove&&s.cure==='chip'?'niama':s.cure==='kiss'?'kiss':s.flags.confessed?'together':'friends'
  return list[pair+(place==='train'?'Train':'Home')]
}
