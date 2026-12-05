import { refs } from '#/data/generated/refs.ts'
import { create as createScene } from '#/definitions/scene.ts'

export default createScene({
  name: 'The Rustmoor job board',
  location: refs.locations.rustmoor_guildhall_job_board,
  illustrations: ['/assets/scenes/the-rustmoor-job-board.webp'],
  npcs: [refs.npcs.hex],
  setup: [
    [
      'Day two in ',
      refs.locations.rustmoor,
      '. The guildhall is up and its job board is out, with four simple jobs pinned to it.',
    ],
    [
      'After a long stretch of being steered, this day is the party’s own: let them pick what they want to do. Side jobs are welcome, and each one is short. Whenever they come back to the guildhall, ',
      refs.scenes.hex_loses_patience,
      ' follows.',
    ],
  ],
  beats: [
    {
      title: 'The board',
      lines: [
        {
          do: [
            ['Four notices are pinned to the new board, the ink barely dry:'],
            ['ESCORT WANTED. Salvage crew hauling a cannon barrel out of the field. 60 gp.'],
            ['MILL WHEEL STUCK. Something living in the sludge. Clear it. 80 gp.'],
            [
              'DISPUTE. Two crews claim the same find. One of them is lying. Tell me which. 40 gp. (SCAM)',
            ],
            [
              'HOLD CLEARANCE. Two of my men went into a crashed ship’s hold and did not come out. Clear it. 120 gp and first pick.',
            ],
          ],
        },
        {
          note: [[refs.npcs.hex, ' watches them read the board, amused.']],
        },
      ],
      outcomes: [
        {
          icon: 'gi/GiPathDistance',
          when: [['They take the escort job.']],
          response: [['Run ', refs.scenes.salvage_escort, '.']],
        },
        {
          icon: 'gi/GiPathDistance',
          when: [['They take the mill job.']],
          response: [['Run ', refs.scenes.the_clogged_mill, '.']],
        },
        {
          icon: 'gi/GiPathDistance',
          when: [['They take the dispute job.']],
          response: [['Run ', refs.scenes.two_crews_one_crystal, '.']],
        },
        {
          icon: 'gi/GiPathDistance',
          when: [['They take the hold clearance job.']],
          response: [['Run ', refs.scenes.the_crew_that_never_left, '.']],
        },
        {
          icon: 'gi/GiConversation',
          when: [
            [
              'They ignore the board and are determined to go and see ',
              refs.npcs.light_13th_marshal,
              '.',
            ],
          ],
          response: [
            [
              'The booth opens just for them. Skip ',
              refs.scenes.hex_loses_patience,
              ' and run ',
              refs.scenes.questions_for_light,
              '.',
            ],
          ],
        },
        {
          icon: 'gi/GiShrug',
          when: [
            ['They take no job and do not ask for ', refs.npcs.light_13th_marshal, ' either.'],
          ],
          response: [['Run ', refs.scenes.hex_loses_patience, ' now.']],
        },
      ],
    },
    {
      title: 'Back at the guildhall',
      lines: [
        {
          do: [
            [
              'When they come back pleased with themselves, ',
              refs.npcs.hex,
              ' is waiting for them.',
            ],
          ],
        },
        { note: [['Run ', refs.scenes.hex_loses_patience, '.']] },
      ],
    },
  ],
})
