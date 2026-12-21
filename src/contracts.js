// Each brief has its own evidence. A plausible detail still needs a source.
export const contracts = [
  {
    client: 'Lantern committee',
    question: 'Where and when can stallholders collect replacement lanterns tonight? What should they bring?',
    chunks: [
      'Festival office · Paper lanterns for the parade arrive on Friday.',
      'Night desk · Replacement lanterns will be at the east market stairs from 18:00 to 19:30 tonight.',
      'Lost property · Collect umbrellas from the west gate before 20:00.',
      'Lighting crew · Show a stall permit to receive a replacement lantern.',
      'Supply note · New hooks come in cartons of thirty.'
    ],
    relevant: [1, 3],
    lines: [
      'Go to the east market stairs between 18:00 and 19:30 tonight.',
      'Bring your stall permit.',
      'Each stall can take two lanterns.'
    ],
    unsupported: [2]
  },
  {
    client: 'Needle & Thread',
    question: 'How much is a rush sleeve repair, and when will it be ready if dropped off at 11:00 today?',
    chunks: [
      'Alterations · A sleeve repair costs ¥800 before extras.',
      'Cleaning · Coats left before noon are ready the next evening.',
      'Tailor’s board · Rush repairs left before noon are ready by 17:00 the same day.',
      'Rush cleaning · Add ¥200 per garment.',
      'Repair counter · Add ¥350 to the usual repair price for rush service.',
      'Fabric desk · Cotton remnants are sold by weight.'
    ],
    relevant: [0, 2, 4],
    lines: [
      'The repair costs ¥1,000 including the rush fee.',
      'An 11:00 drop-off qualifies for same-day service.',
      'The sleeve will be ready by 17:00 today.',
      'There is no charge for delivery.'
    ],
    unsupported: [0, 3]
  },
  {
    client: 'Platform radio',
    question: 'Which train should listeners take for the last direct ride to the harbor tonight, and where does it leave?',
    chunks: [
      'Harbor line · The 23:40 train changes at North Junction.',
      'Morning departures · The first harbor express leaves from track 1.',
      'Tonight · The last direct harbor train is the 23:12 local.',
      'Service desk · Lost tickets can be reported until midnight.',
      'Track board · Tonight’s 23:12 local to the harbor departs from track 4.'
    ],
    relevant: [2, 4],
    lines: [
      'Take the 23:12 local for the last direct ride.',
      'It leaves from track 1.',
      'No change is needed.'
    ],
    unsupported: [1]
  },
  {
    client: 'Mikan cat circle',
    question: 'Where should we bring spare blankets for the cats, and which ones can the shelter use?',
    chunks: [
      'Shelter wish list · We can use clean fleece blankets without loose threads.',
      'Foster desk · Return empty carriers by the river gate.',
      'Laundry room · The large dryer takes ten minutes per coin.',
      'Adoptions · Meet the kittens in the upstairs room on Saturday.',
      'Donation route · Leave blankets in the blue bin behind the bathhouse.'
    ],
    relevant: [0, 4],
    lines: [
      'Choose clean fleece blankets.',
      'The shelter will mend loose threads on arrival.',
      'Take the blankets to the river gate.',
      'The donation bin is blue.'
    ],
    unsupported: [1, 2]
  },
  {
    client: 'Echo cassette club',
    question: 'How do we submit a neighborhood voice recording for the last broadcast?',
    chunks: [
      'Radio archive · Finished programs are kept as FLAC files.',
      'Last broadcast · Save each voice submission as a WAV file.',
      'Club recital · The longest live set is eight minutes.',
      'Voice booth · Keep recordings for the last broadcast to 45 seconds or less.',
      'Dispatch · Send voice submissions to the station kiosk by Thursday at noon.',
      'Station kiosk · The photo printer is out of red ink.'
    ],
    relevant: [1, 3, 4],
    lines: [
      'Save the recording as a WAV file.',
      'Include your full legal name in the filename.',
      'Keep it to 45 seconds or less.',
      'Send it to the station kiosk by noon on Thursday.'
    ],
    unsupported: [1]
  },
  {
    client: 'Blue Tile baths',
    question: 'When is the small bath reopening, and can regulars use their old passes there?',
    chunks: [
      'Small bath · The doors reopen at 16:00 on Monday after tile work.',
      'Large bath · Steam room repairs will continue through Tuesday.',
      'Lockers · Return the brass key at the counter.',
      'Pass desk · Existing bath passes remain valid at the small bath until their printed expiry.',
      'Laundry · Towel bundles are available at reception.'
    ],
    relevant: [0, 3],
    lines: [
      'The small bath reopens on Tuesday at 16:00.',
      'Old passes will still work there.',
      'Check the expiry date printed on your pass.'
    ],
    unsupported: [0]
  },
  {
    client: 'Roof garden co-op',
    question: 'Who will move the tomato seedlings on Sunday, and where should the pots be waiting?',
    chunks: [
      'Garden log · Basil trays will travel with the café owner on Friday.',
      'Sunday pot run · Put tomato pots beside the south lift.',
      'Maintenance · The north lift has a new call button.',
      'Garden supplies · Empty trays can be stacked near the sink.',
      'Sunday roster · Ren and Yui will carry the tomato seedlings.',
      'Water duty · Sora checks the irrigation timer each morning.'
    ],
    relevant: [1, 4],
    lines: [
      'Ren and Yui will move the seedlings on Sunday.',
      'Set the pots beside the south lift.',
      'They will arrive before sunrise.',
      'Sora will drive the truck.'
    ],
    unsupported: [2, 3]
  },
  {
    client: 'Parcel bicycle desk',
    question: 'Can a 6 kg parcel go by bicycle to the station, and what will the trip cost?',
    chunks: [
      'Courier chart · Bicycle deliveries accept up to 8 kg per parcel.',
      'Van desk · Trips to the station start at ¥900.',
      'Bicycle rates · The station route costs ¥400 before weight fees.',
      'Bicycle rates · Add a flat ¥120 for any parcel over 5 kg.',
      'Ride hire · A rental bike requires a refundable deposit.',
      'Dispatch · The riverside route is closed for resurfacing.'
    ],
    relevant: [0, 2, 3],
    lines: [
      'A 6 kg parcel fits the bicycle limit.',
      'The station route starts at ¥400.',
      'The total is ¥640 because the surcharge applies twice.'
    ],
    unsupported: [2]
  },
  {
    client: 'Rainlight cinema',
    question: 'Where will the outdoor screening move if it rains, and how will ticket holders find out?',
    chunks: [
      'Saturday matinee · School groups enter through the side door.',
      'Rain plan · The outdoor screening moves into the tram depot if it rains.',
      'Refund desk · Bring your receipt for a damaged ticket.',
      'Equipment · Keep projector cases under the awning.',
      'Rain plan · Ticket holders receive the venue decision by text message at 15:00.'
    ],
    relevant: [1, 4],
    lines: [
      'In wet weather the film moves to the tram depot.',
      'The cinema will send an email at 15:00.',
      'Ticket holders should watch for a text message at 15:00.'
    ],
    unsupported: [1]
  },
  {
    client: 'Paper Moon press',
    question: 'What is the order deadline for the farewell zine, how much is one copy, and where do we collect it?',
    chunks: [
      'Zine orders · Reservations close at 20:00 on Wednesday.',
      'Illustrators · Cover sketches must arrive by Tuesday morning.',
      'Print counter · Postcards cost ¥100 each.',
      'Farewell zine · One copy is ¥650.',
      'Book launch · The reading takes place in the tea room.',
      'Zine orders · Collect reserved copies from the red cart outside the bookstore.'
    ],
    relevant: [0, 3, 5],
    lines: [
      'Reserve by Tuesday morning.',
      'Pay ¥650 per copy.',
      'Collect the zine inside the tea room.',
      'The collection cart is red.'
    ],
    unsupported: [0, 2]
  },
  {
    client: 'Tin Roof arcade league',
    question: 'Which game counts for the pairs tournament, and what proof of a score is accepted?',
    chunks: [
      'Solo ladder · Pixel Drift scores reset at midnight.',
      'Prize desk · Collect enamel pins on the final evening.',
      'Pairs rules · Only scores from Twin Comet count toward the tournament.',
      'Pairs rules · Submit a photo showing both initials and the final score.',
      'Repair slip · The left joystick on the racing cabinet has been replaced.'
    ],
    relevant: [2, 3],
    lines: [
      'Play Twin Comet for the pairs tournament.',
      'A handwritten score is enough.',
      'A photo should show both initials and the final score.',
      'You must submit it before midnight.'
    ],
    unsupported: [1, 3]
  },
  {
    client: 'Last Stop kitchen',
    question: 'How many lunch boxes do we need for the two moving crews, and where should we deliver them?',
    chunks: [
      'West crew · Please send one lunch box for each of our nine movers.',
      'Office team · Six people signed up for tea.',
      'Loading plan · Empty crates go beside the ticket machines.',
      'East crew · Our seven movers each need one lunch box.',
      'Meal route · Both moving crews collect lunch from the north platform bench.',
      'Kitchen note · Soup pots are due back at 18:30.'
    ],
    relevant: [0, 3, 4],
    lines: [
      'Pack sixteen lunch boxes in total.',
      'Seven are for the east crew.',
      'Bring the boxes to the ticket machines.',
      'Both crews collect lunch at the north platform bench.'
    ],
    unsupported: [2]
  }
]

// Reward coverage and precision equally. Selecting every line loses credit for false alarms.
function overlap(expected, selected) {
  const choices = new Set(selected)
  const hits = expected.filter(index => choices.has(index)).length
  return hits / (expected.length + choices.size - hits)
}

export function pay(contract, picks, flags) {
  return 60 + Math.round(45 * overlap(contract.relevant, picks) + 45 * overlap(contract.unsupported, flags))
}
