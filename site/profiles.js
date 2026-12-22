// Keys match the English names in Lab.names. Biographies and lesson prompts are separate.
const mentorProfiles = {
  'Tommy Flowers': {
    years: '1905–1998',
    field: ['United Kingdom · Telecoms engineer', '英国 · 通信工程师'],
    brief: [
      'Flowers took ideas from telephone exchanges into early electronic computing. He led the team that built Colossus.',
      '弗劳尔斯把研制电话交换设备的经验带进了早期电子计算机的设计。他带领团队建造了“巨人”计算机。'
    ],
    history: [
      'At the Post Office Research Station in Dollis Hill, London, Flowers faced a reliability problem. Valves often failed as they heated up and cooled down. His team kept them running at a steady temperature. Colossus was in service at Bletchley Park by February 1944.',
      '在伦敦多利斯山的邮政研究站，弗劳尔斯遇到过一个难题。电子管反复升温、降温，很容易损坏。团队让机器保持通电，减少冷热循环。1944 年 2 月，“巨人”已在布莱切利园投入运行。'
    ],
    lesson: [
      'Move the lens from strip D to the gap between A and B. Both measurements read 1. On D you measure metal, but between A and B you measure empty space. Which minimum applies each time?',
      '把镜头从金属条 D 移到 A 和 B 之间。两次读数都是 1。第一次量的是金属本身，第二次量的是中间的空隙。两次该分别和哪个下限比较？'
    ],
    sources: [
      {title:['Tommy Flowers · Life and work','弗劳尔斯的生平与工作'], publisher:['English Heritage','English Heritage'], url:'https://www.english-heritage.org.uk/visit/blue-plaques/tommy-flowers/'},
      {title:['Building Colossus','“巨人”计算机的建造过程'], publisher:['The National Museum of Computing','英国国家计算机博物馆'], url:'https://www.tnmoc.org/colossus'}
    ]
  },
  'Lynn Conway': {
    years: '1938–2024',
    field: ['United States · Computer engineer', '美国 · 计算机工程师'],
    brief: [
      'Conway developed scalable rules for chip design. Her teaching helped students design integrated circuits of their own.',
      '康威提出了可按比例缩放的芯片设计规则。她还把这套方法带进大学课堂，让学生也能亲手设计集成电路。'
    ],
    history: [
      'At Xerox PARC, Conway developed a way to express layout rules in terms of a common unit of length. She co-wrote Introduction to VLSI Systems with Carver Mead and taught the new methods at MIT in 1978.',
      '在施乐帕洛阿尔托研究中心，康威用一个共同的长度单位来表达版图规则。她与卡弗·米德合著《超大规模集成电路系统导论》，并于 1978 年在麻省理工学院开课，教授这套设计方法。'
    ],
    lesson: [
      'Suppose D appears twice and the A–B gap is missing. The total still reads two. Match each marker to its layer, rule and location before you sign off on the count.',
      '如果金属条 D 被记了两次，A 和 B 的间距又恰好漏报，总数仍是两条。先把每个标记和图层、规则、位置一一对上，再确认总数。'
    ],
    sources: [
      {title:['Lynn Conway · Biography','康威的生平与教学'], publisher:['Computer History Museum','计算机历史博物馆'], url:'https://computerhistory.org/profile/lynn-conway/'},
      {title:['Designing VLSI systems','超大规模集成电路设计'], publisher:['National Inventors Hall of Fame','美国国家发明家名人堂'], url:'https://www.invent.org/inductees/lynn-conway'}
    ]
  }
}
